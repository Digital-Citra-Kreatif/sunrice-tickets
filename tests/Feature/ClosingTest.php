<?php

declare(strict_types=1);

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Contracts\Bus\Dispatcher;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Sunrice\Tickets\Closing;
use Sunrice\Tickets\Conversation;
use Sunrice\Tickets\Mail\TicketMail;
use Sunrice\Tickets\Message;
use Sunrice\Tickets\State;
use Sunrice\Tickets\Ticket;

beforeEach(function () {
    $this->travelTo('2026-03-02 09:30:00');
    $this->ana = user('Ana');
    colleague(); // Before any savepoint: what permissions there are is kept in memory, also when they are rolled back.
    $this->ticket = ticket($this->ana);
    $this->tick = fn () => $this->artisan('tickets:tick')->assertSuccessful()->run();
    /** How many mails that it closes went out until now. */
    $this->told = fn (): int => Notification::sent($this->ana, TicketMail::class, fn (TicketMail $mail): bool => str_contains((string) $mail->toMail()->subject, 'closes'))->count();
    $this->state = fn (): State => $this->ticket->refresh()->state;
    $this->reply = fn () => app(Conversation::class)->reply($this->ana, $this->ticket->id, 'Still here.');
});

/**
 * Lives through weeks, an hour at a time as the schedule does or as it is
 * said, and gives the first thing that isn't as promised, or null.
 */
function brokenPromise(): ?string
{
    $life = function (array $events, int $days, ?Closure $runs = null): array {
        DB::statement('savepoint this_moment');
        $start = now()->toImmutable();
        Notification::fake();
        answer(test()->ticket);
        $seen = [];
        for ($hour = 1; $hour <= $days * 24; $hour += 6) {
            test()->travelTo($start->addHours($hour));
            foreach ($events as $at => $event) {
                if ($at > $hour - 6 && $at <= $hour) {
                    $event();
                }
            }
            if ($runs === null || $runs($hour)) {
                [$told, $was] = [(test()->told)(), (test()->state)()];
                (test()->tick)();
                (test()->told)() > $told && $seen[] = 'told '.intdiv($hour, 24);
                $was !== State::Closed && (test()->state)() === State::Closed && $seen[] = 'closed '.intdiv($hour, 24);
            }
        }
        DB::statement('rollback to savepoint this_moment');
        test()->travelTo($start);
        settings(['closeDays' => 7]);

        return $seen;
    };
    $lives = [
        'nobody replies' => [[], 12, null, ['told 5', 'closed 7']],
        'the customer replies after the mail' => [[6 * 24 => test()->reply], 20, null, ['told 5']],
        'another answer after the mail' => [[6 * 24 => fn () => answer(test()->ticket)], 20, null, ['told 5', 'told 11', 'closed 13']],
        'nothing ran for a month' => [[], 45, fn (int $hour): bool => $hour > 30 * 24, ['told 30', 'closed 32']],
        'nothing ran for a month after the mail' => [[], 45, fn (int $hour): bool => $hour < 6 * 24 || $hour > 36 * 24, ['told 5', 'told 36', 'closed 38']],
        'more days from now on' => [[6 * 24 => fn () => settings(['closeDays' => 20])], 30, null, ['told 5', 'told 18', 'closed 20']],
        'fewer days from now on' => [[1 => fn () => settings(['closeDays' => 90]), 30 * 24 => fn () => settings(['closeDays' => 3])], 40, null, ['told 30', 'closed 32']],
    ];
    foreach ($lives as $name => [$events, $days, $runs, $expected]) {
        $seen = $life($events, $days, $runs);
        if ($seen !== $expected) {
            return $name.': '.implode(', ', $seen);
        }
    }

    return null;
}

it('closes what nobody replies to, and never without a mail two days before', function () {
    expect(brokenPromise())->toBeNull();
});

it('notices when it closes otherwise', function (Closure $fault, string $first) {
    app()->instance(Closing::class, $fault());
    expect(brokenPromise())->toStartWith($first);
})->with([
    'without a mail' => [fn () => new class extends Closing
    {
        public function toClose(): Builder
        {
            return Ticket::query()->where('state', State::Answered)->where('turned_at', '<=', now()->subDays(7));
        }
    }, 'nothing ran for a month: closed 30'],
    'after a mail of long ago' => [fn () => new class extends Closing
    {
        public function toClose(): Builder
        {
            return Ticket::query()->where('state', State::Answered)->where('turned_at', '<=', now()->subDays(7))->where('warned_at', '<=', now()->subDays(2));
        }
    }, 'nothing ran for a month after the mail: told 5, closed 36'],
    'also what waits for staff' => [fn () => new class extends Closing
    {
        public function toClose(): Builder
        {
            return Ticket::query()->where('state', '!=', State::Closed)->where('turned_at', '<=', now()->subDays(7));
        }
    }, 'the customer replies after the mail: told 5, closed'],
    'with a mail at every run' => [fn () => new class extends Closing
    {
        public function toWarn(): Builder
        {
            return Ticket::query()->where('state', State::Answered)->where('turned_at', '<=', now()->subDays(5));
        }
    }, 'nobody replies: told 5, told 5'],
    'by the days of before' => [fn () => new class extends Closing
    {
        public function toClose(): Builder
        {
            return Ticket::query()->where('state', State::Answered)->where('turned_at', '<=', now()->subDays(7))->whereBetween('warned_at', [now()->subDays(4), now()->subDays(2)]);
        }
    }, 'more days from now on: told 5, closed 7'],
]);

it('only closes: everything that was in it is there, and a reply opens it again', function () {
    answer($this->ticket, files: [picture()]);
    note($this->ticket, 'Careful');
    $was = Message::query()->with('files')->get()->toArray();
    $this->travel(5)->days();
    ($this->tick)();
    $this->travel(2)->days();
    ($this->tick)();
    expect(($this->state)())->toBe(State::Closed)->and($this->ticket->turned_at->equalTo(now()))->toBeTrue()
        ->and(Message::query()->with('files')->get()->toArray())->toBe($was);
    ($this->reply)();
    expect(($this->state)())->toBe(State::Open)->and($this->ticket->warned_at)->toBeNull();
});

it('does nothing twice when it runs twice', function () {
    answer($this->ticket);
    $this->travel(5)->days();
    [$first, $second] = [app(Closing::class)->toWarn()->sole()->id, app(Closing::class)->toWarn()->sole()->id]; // Both have found it.
    expect([app(Conversation::class)->warn($first), app(Conversation::class)->warn($second), ($this->told)()])->toBe([true, false, 1]);
    $this->travel(2)->days();
    expect([app(Conversation::class)->expire($first), app(Conversation::class)->expire($second)])->toBe([true, false]);
});

it('tells it in the language of the customer, with the day in the zone of the panel', function () {
    config(['sunrice-admin.timezone' => 'Asia/Jakarta']);
    app()->setLocale('id');
    ($this->reply)();
    app()->setLocale('en');
    answer($this->ticket);
    $this->travelTo('2026-03-10 18:00:00'); // The 11th in Jakarta.
    ($this->tick)();
    $mail = Notification::sent($this->ana, TicketMail::class)->last();
    app()->setLocale($mail->locale);
    expect($mail->toMail()->introLines[0])->toBe('Kami belum menerima balasan Anda, jadi tiket ini akan ditandai selesai pada 13 Maret 2026.');
});

it('closes nothing that it couldn\'t tell about, goes on with the others and says that it failed', function () {
    $other = ticket(user('Ben'));
    answer($this->ticket);
    answer($other);
    $this->travel(5)->days();
    $real = app(Dispatcher::class);
    $dispatcher = Mockery::mock($real)->makePartial();
    $dispatcher->shouldReceive('dispatch')->once()->andThrow(new RuntimeException('No queue.'));
    $dispatcher->shouldReceive('dispatch')->andReturnUsing($real->dispatch(...));
    app()->instance(Dispatcher::class, $dispatcher);
    $this->artisan('tickets:tick')->expectsOutputToContain('It failed for 1')->assertFailed()->run();
    expect([$this->ticket->refresh()->warned_at, $other->refresh()->warned_at === null])->toBe([null, false]);

    app()->instance(Dispatcher::class, $real);
    ($this->tick)();
    expect($this->ticket->refresh()->warned_at)->not->toBeNull()->and(($this->told)())->toBe(1);
});

it('does nothing while tickets are off, and tells it again after weeks', function () {
    answer($this->ticket);
    $this->travel(5)->days();
    ($this->tick)();
    settings(['tickets' => false]);
    $this->travel(30)->days();
    ($this->tick)();
    expect(($this->state)())->toBe(State::Answered);
    settings();
    ($this->tick)();
    expect([($this->state)(), ($this->told)()])->toBe([State::Answered, 2]);
    $this->travel(2)->days();
    ($this->tick)();
    expect(($this->state)())->toBe(State::Closed);
});

it('is in the schedule, once at a time', function () {
    $events = array_values(array_filter(app(Schedule::class)->events(), fn ($event): bool => str_contains((string) $event->command, 'tickets:tick')));
    expect($events)->toHaveCount(1)->and($events[0]->expression)->toBe('0 * * * *')->and($events[0]->withoutOverlapping)->toBeTrue();
});
