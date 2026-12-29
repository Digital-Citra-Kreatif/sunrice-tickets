<?php

declare(strict_types=1);

use Illuminate\Cache\ArrayStore;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\ChannelManager;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Queue;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Panels;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Tickets\Conversation;
use Sunrice\Tickets\CustomerTickets;
use Sunrice\Tickets\Mail\Occasion;
use Sunrice\Tickets\Mail\Recipients;
use Sunrice\Tickets\Mail\TellAbout;
use Sunrice\Tickets\Mail\TicketMail;
use Sunrice\Tickets\People;
use Sunrice\Tickets\Staff\Colleagues;
use Sunrice\Tickets\Ticket;
use Symfony\Component\Mime\Email;

beforeEach(function () {
    app()->forgetInstance(ChannelManager::class); // Real mails, that stay in an array.
    Notification::clearResolvedInstances();
    $this->freezeSecond();
    settings(['address' => 'help@example.com', 'categories' => 'secret-category']);
    [$this->olga, $this->ana] = [user('Olga'), user('Ana')];
    [$this->rina, $this->sara] = [staff('Rina', 'tickets.view', 'tickets.answer'), staff('Sara', 'tickets.view', 'tickets.answer')];
    $this->bakery = workspaces()->create($this->olga, 'secret-bakery');
    $this->row = admit($this->ana, $this->bakery);
    $this->open = fn (): Ticket => app(Conversation::class)->open($this->ana, ['workspace_id' => $this->bakery->id, 'category' => 'secret-category', 'subject' => 'secret-subject', 'body' => 'secret-body', 'files' => [picture()]]);
    $this->ticket = ($this->open)();
    $this->say = fn ($who, string $body = 'secret-reply') => app(Conversation::class)->reply($who, $this->ticket->id, $body);
    $this->give = fn ($to) => app(Conversation::class)->arrange($this->sara, $this->ticket, ['assignee_id' => $to?->id]);
    /** @return list<Email> what went out since the last time it was asked */
    $this->mails = fn (): array => tap(array_map(fn ($sent) => $sent->getOriginalMessage(), Mail::mailer('array')->getSymfonyTransport()->messages()->all()), fn () => Mail::mailer('array')->getSymfonyTransport()->flush());
    $this->to = fn (): array => array_map(fn (Email $mail): string => explode('@', $mail->getTo()[0]->getAddress())[0], ($this->mails)());
    ($this->mails)();
});

/**
 * What happened, about what the mail is, and who gets one.
 *
 * @return array<string, array{Closure, Occasion, list<string>}>
 */
function occasions(): array
{
    $answered = function (): void {
        answer($this->ticket, 'secret-answer');
    };
    $given = function (): void {
        ($this->give)($this->rina);
    };
    $and = fn (Closure ...$steps) => function () use ($steps): void {
        array_map(fn (Closure $step) => $step->call($this), $steps);
    };
    $lost = fn () => $this->rina->revokePermissionTo('tickets.answer');
    $warned = fn () => $this->ticket->forceFill(['warned_at' => now()])->save();

    return [
        'a new ticket' => [fn () => null, Occasion::Opened, ['help']],
        'a new ticket, and there is no address' => [fn () => settings(['address' => '']), Occasion::Opened, []],
        'a new ticket that has its answer already' => [$answered, Occasion::Opened, []],
        'a reply in a ticket of nobody' => [fn () => null, Occasion::Replied, ['help']],
        'a reply in a ticket of Rina' => [$given, Occasion::Replied, ['rina']],
        'a reply, and Rina no longer may answer' => [$and($given, $lost), Occasion::Replied, ['help']],
        'a reply, and Rina is locked' => [$and($given, fn () => app(AccountGuard::class)->lock($this->rina)), Occasion::Replied, ['help']],
        'a reply that has its answer already' => [$and($given, $answered), Occasion::Replied, []],
        'a ticket for Rina' => [$given, Occasion::Assigned, ['rina']],
        'a ticket for Rina, who no longer may answer' => [$and($given, $lost), Occasion::Assigned, []],
        'a ticket for Rina that is closed already' => [$and($given, fn () => app(Conversation::class)->close($this->ana, $this->ticket)), Occasion::Assigned, []],
        'an answer' => [$answered, Occasion::Answered, ['ana']],
        'an answer, and the owner wrote too' => [$and(fn () => ($this->say)($this->olga), $answered), Occasion::Answered, ['ana', 'olga']],
        'an answer, and the opener is removed' => [$and($answered, fn () => workspaces()->remove($this->olga, $this->bakery, $this->row->id)), Occasion::Answered, ['olga']],
        'an answer, and the opener is locked' => [$and($answered, fn () => app(AccountGuard::class)->lock($this->ana)), Occasion::Answered, ['olga']],
        'an answer, and the workspace is gone' => [$and($answered, fn () => workspaces()->delete($this->olga, $this->bakery)), Occasion::Answered, []],
        'an answer, and the owner who wrote is one no more' => [$and(fn () => ($this->say)($this->olga), $answered, fn () => transfer($this->bakery, admit(user('Tom'), $this->bakery))), Occasion::Answered, ['ana']],
        'an answer, and the customer went on' => [$and($answered, fn () => ($this->say)($this->ana)), Occasion::Answered, []],
        'an answer, and staff closed it' => [$and($answered, fn () => app(Conversation::class)->finish($this->ticket, $this->ticket->messages()->max('id'))), Occasion::Answered, ['ana']],
        'an answer, and what was in it is removed' => [$and(fn () => ($this->say)($this->olga), $answered, fn () => app(Conversation::class)->forget($this->ana->id)), Occasion::Answered, []],
        'an answer, and tickets are off' => [$and($answered, fn () => settings(['tickets' => false])), Occasion::Answered, []],
        'the end that comes' => [$and($answered, $warned), Occasion::Closing, ['ana']],
        'the end that comes, and the customer replied' => [$and($answered, $warned, fn () => ($this->say)($this->ana)), Occasion::Closing, []],
        'the end that comes, and an answer came after it' => [$and($answered, $warned, $answered), Occasion::Closing, []],
    ];
}

/** The first occasion whose mail goes to somebody else than it should, or null. */
function misdirected(): ?string
{
    foreach (occasions() as $name => [$happened, $occasion, $expected]) {
        DB::statement('savepoint this_moment'); // Not a transaction: a mail would wait for the end of it.
        $happened->call(test());
        (test()->mails)();
        inTheOffice();
        dispatch(new TellAbout($occasion, test()->ticket->id));
        $to = (test()->to)();
        sort($to);
        DB::statement('rollback to savepoint this_moment');
        test()->ticket = test()->ticket->fresh();
        test()->bakery = test()->bakery->fresh();
        foreach (['olga', 'ana', 'rina', 'sara'] as $person) {
            test()->{$person} = test()->{$person}->fresh();
        }
        app()->forgetScopedInstances();
        settings(['address' => 'help@example.com', 'categories' => 'secret-category']);
        if ($to !== $expected) {
            return $name.': '.implode(', ', $to);
        }
    }

    return null;
}

it('goes to who it is for, and to nobody else', function () {
    expect(misdirected())->toBeNull();
});

it('notices when a mail goes to somebody else', function (Closure $fault, string $first) {
    app()->instance(Recipients::class, $fault->call($this));
    expect(misdirected())->toStartWith($first);
})->with([
    'everybody who can read it' => [fn () => new class(app(CustomerTickets::class)) extends Recipients
    {
        protected function customers(Ticket $ticket): array
        {
            return $this->tickets->readers($ticket);
        }
    }, 'an answer: '],
    'who wrote, whether they can read it or not' => [fn () => new class(app(CustomerTickets::class)) extends Recipients
    {
        protected function customers(Ticket $ticket): array
        {
            return array_values(People::find($ticket->messages()->where('kind', 'customer')->pluck('author_id')->all()));
        }
    }, 'an answer, and the opener is removed: '],
    'only who opened it' => [fn () => new class(app(CustomerTickets::class)) extends Recipients
    {
        protected function customers(Ticket $ticket): array
        {
            return array_values(array_filter($this->tickets->readers($ticket), fn (Model $reader): bool => People::id($reader) === $ticket->opener_id));
        }
    }, 'an answer, and the owner wrote too: '],
    'whoever has the ticket, also without the permission' => [fn () => new class(app(CustomerTickets::class)) extends Recipients
    {
        protected function assignee(Ticket $ticket): array
        {
            return array_values(People::find([$ticket->assignee_id]));
        }
    }, 'a reply, and Rina no longer may answer: '],
    'all who can answer' => [fn () => new class(app(CustomerTickets::class)) extends Recipients
    {
        protected function assignee(Ticket $ticket): array
        {
            return array_values(People::find(array_keys(Colleagues::answering())));
        }
    }, 'a reply in a ticket of nobody: '],
    'a ticket as it was' => [fn () => new class(app(CustomerTickets::class)) extends Recipients
    {
        public function of(Occasion $occasion, ?Ticket $ticket): array
        {
            return $occasion === Occasion::Answered ? $this->customers($ticket) : parent::of($occasion, $ticket);
        }
    }, 'an answer, and the customer went on: '],
]);

it('is asked again when it is sent: a queue can be hours behind', function () {
    Queue::fake([TellAbout::class]);
    answer($this->ticket);
    $answer = Queue::pushed(TellAbout::class)->sole();
    ($this->give)($this->rina);
    $mail = fn (Occasion $occasion): TicketMail => new TicketMail($occasion, $this->ticket, $occasion === Occasion::Answered ? $answer->number : 1);
    $this->ticket->forceFill(['warned_at' => now()])->save();
    expect([$mail(Occasion::Answered)->shouldSend($this->ana), $mail(Occasion::Closing)->shouldSend($this->ana), $mail(Occasion::Assigned)->shouldSend($this->rina), $mail(Occasion::Answered)->shouldSend($this->olga), $mail(Occasion::Opened)->shouldSend(Notification::route('mail', 'help@example.com'))])
        ->toBe([true, true, true, false, false]);

    ($this->give)($this->sara);
    expect($mail(Occasion::Assigned)->shouldSend($this->rina))->toBeFalse();
    ($this->say)($this->ana);
    settings(['address' => 'other@example.com']);
    ($this->give)(null);
    expect([$mail(Occasion::Answered)->shouldSend($this->ana), $mail(Occasion::Closing)->shouldSend($this->ana)])->toBe([false, false])
        ->and($mail(Occasion::Replied)->shouldSend(Notification::route('mail', 'help@example.com')))->toBeFalse()
        ->and($mail(Occasion::Replied)->shouldSend(Notification::route('mail', 'other@example.com')))->toBeTrue();
});

it('says nothing of what is in the ticket, and where to read it', function (string $locale, string $brand) {
    foreach ([$this->olga, $this->ana, $this->rina, $this->sara] as $person) {
        $person->forceFill(['name' => "secret-{$person->name}"])->save();
    }
    app()->setLocale($locale);
    ($this->say)($this->ana);
    $this->ticket->refresh();
    app()->setLocale('en'); // Whoever answers works in another language.
    config(['app.url' => 'https://real.example.com']);
    $all = [];
    foreach (occasions() as [$happened, $occasion, $to]) {
        if ($to !== [] && ! isset($all[$occasion->value])) {
            $happened->call($this);
            ($this->mails)();
            dispatch(new TellAbout($occasion, $this->ticket->id));
            $all[$occasion->value] = ($this->mails)()[0];
        }
    }
    expect($all)->toHaveCount(5);
    foreach ($all as $occasion => $mail) {
        $where = Occasion::from($occasion)->isForStaff() ? 'admin' : 'app';
        $said = $mail->getSubject().$mail->getHtmlBody().$mail->getTextBody();
        expect($said)->not->toContain('secret-')->toContain("https://real.example.com/{$where}/tickets/{$this->ticket->id}")
            ->and($mail->getSubject())->toContain("#{$this->ticket->id}")->toMatch($where === 'app' && $locale === 'id' ? '/^Tiket /' : '/icket #/')
            ->and($mail->getAttachments())->toBe([]);
        // Laravel's own lines around it too: under the button, and at the end.
        if ($where === 'app' && $locale === 'id') {
            expect($said)->toContain('tidak berfungsi? Salin alamat ini')->toContain('Hak cipta')->not->toContain('trouble')->not->toContain('rights reserved');
        }
    }
})->with([['en', 'Regards'], ['id', 'Salam']]);

it('is one for a turn, however much is written in it', function () {
    expect(($this->to)())->toBe([]);
    ($this->say)($this->ana);
    ($this->say)($this->olga);
    expect(($this->to)())->toBe([]); // It was staff's turn since it was opened, and they know.

    foreach ([0, 2, 5] as $minutes) {
        $this->travel($minutes)->minutes();
        answer($this->ticket);
    }
    expect(($this->to)())->toBe(['olga', 'ana']);
    ($this->say)($this->ana);
    ($this->say)($this->ana);
    expect(($this->to)())->toBe(['secret-colleague']); // Whose ticket it is since the answer.
});

it('has another mail for an answer that comes much later', function () {
    answer($this->ticket);
    $this->travel(59)->minutes();
    answer($this->ticket);
    expect(($this->to)())->toBe(['ana']);
    $this->travel(61)->minutes();
    answer($this->ticket);
    expect(($this->to)())->toBe(['ana']);
});

it('has none for a note, a priority, or a ticket that somebody takes themselves', function () {
    app(Conversation::class)->note($this->rina, $this->ticket, 'x');
    app(Conversation::class)->arrange($this->rina, $this->ticket, ['priority' => 1]);
    app(Conversation::class)->arrange($this->rina, $this->ticket, ['assignee_id' => $this->rina->id]);
    app(Conversation::class)->finish($this->ticket, $this->ticket->messages()->max('id'));
    expect(($this->to)())->toBe([]);
    app(Conversation::class)->arrange($this->rina, $this->ticket, ['assignee_id' => null]);
    expect(($this->to)())->toBe([]);
});

it('finds staff from a request of a customer too, also without a queue', function () {
    ($this->give)($this->rina);
    answer($this->ticket);
    ($this->mails)();
    customer($this->ana)->post("/app/tickets/{$this->ticket->id}/reply", ['body' => 'More'])->assertSessionHasNoErrors();
    expect(($this->to)())->toBe(['rina']);
    customer($this->ana)->post('/app/tickets', ['workspace_id' => null, 'category' => 'secret-category', 'subject' => 'x', 'body' => 'x'])->assertSessionHasNoErrors();
    expect(($this->to)())->toBe(['help']);
});

it('never makes a message fail: whoever reads an error sends it again', function () {
    Queue::shouldReceive('connection')->andThrow(new RuntimeException('No queue.'));
    ($this->say)($this->ana, 'Twice?');
    expect($this->ticket->messages()->where('body', 'Twice?')->count())->toBe(1);
});

/** From now the mails wait for a worker. This runs it: what is due by now. */
function slowQueue(): Closure
{
    Queue::fake([TellAbout::class]);
    $done = [];

    return function () use (&$done): void {
        foreach (Queue::pushed(TellAbout::class) as $at => $job) {
            if (! isset($done[$at]) && ($job->delay === null || now()->greaterThanOrEqualTo($job->delay))) {
                $done[$at] = true;
                inTheOffice();
                app()->call([$job, 'handle']);
            }
        }
    };
}

it('sends staff one in ten minutes for a ticket, however often it is closed and opened again', function (string $cache) {
    Cache::extend('text', fn () => Cache::repository(new class extends ArrayStore
    {
        /** As Redis does: a number comes back as text. */
        public function get($key): mixed
        {
            return is_int($value = parent::get($key)) ? (string) $value : $value;
        }
    }));
    config(['cache.stores.text' => ['driver' => 'text'], 'cache.default' => $cache]);
    $work = slowQueue();
    $sent = [];
    foreach (range(0, 24) as $minute) {
        app(Conversation::class)->close($this->ana, $this->ticket);
        ($this->say)($this->ana);
        $work();
        $sent[] = count(($this->to)());
        $this->travel(1)->minutes();
    }
    expect($sent[0])->toBe(1)->and(array_keys(array_filter($sent)))->toBe([0, 10, 20])->and(array_sum($sent))->toBe(3);
    $this->travel(10)->minutes();
    $work();
    expect(($this->to)())->toBe(['help']); // The last reply isn't lost: it only waited.

    answer($this->ticket);
    $this->travel(10)->minutes();
    ($this->say)($this->ana);
    $work();
    expect(($this->to)())->toContain('secret-colleague'); // And after a while it is at once again.
})->with(['a cache that keeps numbers' => 'array', 'a cache that gives them back as text' => 'text']);

it('has one mail of what happened twice before a slow queue came to it', function () {
    $work = slowQueue();
    array_map($this->give, [$this->rina, $this->sara, $this->rina]);
    $work();
    expect(($this->to)())->toBe(['rina']);

    answer($this->ticket);
    ($this->say)($this->ana);
    answer($this->ticket);
    $work();
    expect(($this->to)())->toBe(['ana']);
});

it('asks once more when the mail itself waited', function () {
    answer($this->ticket);
    $mail = fn (): TicketMail => new TicketMail(Occasion::Answered, $this->ticket, (new TellAbout(Occasion::Answered, $this->ticket->id))->number);
    [$first, $second] = [$mail(), $mail()];
    expect([$first->shouldSend($this->ana), $second->shouldSend($this->ana)])->toBe([false, true]);
});

it('tells of an answer when staff closed the ticket before a slow queue came to it, and not when the customer did', function (Closure $meanwhile, array $to) {
    $work = slowQueue();
    answer($this->ticket);
    $meanwhile->call($this);
    $work();
    expect(($this->to)())->toBe($to);
})->with(function () {
    $finish = fn () => app(Conversation::class)->finish($this->ticket, $this->ticket->messages()->max('id'));
    $close = fn () => app(Conversation::class)->close($this->ana, $this->ticket);

    return [
        'staff closed it' => [$finish, ['ana']],
        'the customer closed it' => [$close, []],
        'the customer closed it, and staff answered again' => [function () use ($close, $finish) {
            $close->call($this);
            answer($this->ticket);
            $finish->call($this);
        }, ['ana']],
        'the customer wrote again, and staff closed it' => [function () use ($finish) {
            ($this->say)($this->ana);
            $finish->call($this);
        }, []],
    ];
});

it('says how to go on when the ticket is closed', function (int $days, string $says, string $not) {
    settings(['reopenDays' => $days]);
    slowQueue();
    answer($this->ticket);
    $lines = fn (): string => implode(' ', (new TicketMail(Occasion::Answered, $this->ticket, 1))->toMail()->outroLines);
    expect($lines())->toBe('We don\'t read replies to this email. Write in the ticket instead.');
    app(Conversation::class)->finish($this->ticket, $this->ticket->messages()->max('id'));
    expect($lines())->toContain('This ticket is closed.')->toContain($says)->not->toContain($not);
})->with(['it can be opened again' => [14, 'Write in the ticket', 'Open a new one'], 'it can\'t' => [0, 'Open a new one', 'Write in the ticket']]);

it('keeps only unseen mail when a newer answer cannot be queued', function (bool $seen) {
    $work = slowQueue();
    answer($this->ticket);
    if ($seen) {
        ($this->say)($this->ana);
    } else {
        $this->travel(2)->hours();
    }
    $queue = Queue::getFacadeRoot();
    Queue::shouldReceive('connection')->andThrow(new RuntimeException('No queue.'));
    answer($this->ticket);
    Queue::swap($queue);
    $work();
    expect(($this->to)())->toBe($seen ? [] : ['ana']);
})->with([true, false]);

/** @return list<string> who signs each mail that went out since */
function signed(): array
{
    return array_map(fn (Email $mail): string => preg_match('/^Regards,\s+(.+)$/m', (string) $mail->getTextBody(), $name) === 1 ? trim($name[1]) : '', (test()->mails)());
}

it('is signed with the name of the panel of who gets it, whatever panel it is caused in', function (string $panel) {
    [$office, $brand] = ['Admin', 'Acme'];
    expect([Panels::default()->mailBrand()->name, Panels::get('customer')->mailBrand()->name])->toBe([$office, $brand]);
    $signed = [];
    foreach (occasions() as [$happened, $occasion, $to]) {
        if ($to !== [] && ! isset($signed[$occasion->value])) {
            $happened->call($this);
            ($this->mails)();
            Panels::run($panel, fn () => dispatch(new TellAbout($occasion, $this->ticket->id))); // On the sync queue it is a job like any other: packed, with its own panel.
            $signed[$occasion->value] = signed();
        }
    }
    expect($signed)->toBe(['opened' => [$office], 'replied' => [$office], 'assigned' => [$office], 'answered' => [$brand], 'closing' => [$brand]]);

    // Also when it isn't made in a job.
    $made = array_map(fn (Occasion $occasion): string => Panels::run($panel, fn (): string => (string) (new TicketMail($occasion, $this->ticket, 1))->toMail()->salutation), Occasion::cases());
    expect($made)->toBe(["Regards,  \n{$office}", "Regards,  \n{$office}", "Regards,  \n{$office}", "Regards,  \n{$brand}", "Regards,  \n{$brand}", "Regards,  \n{$brand}"]);
})->with(['that of customers' => ['customer'], 'that of staff' => [Panel::DEFAULT]]);

it('is signed so when a customer, a colleague or the schedule does it', function () {
    $page = "/tickets/{$this->ticket->id}";
    $seen = fn (): int => (int) $this->ticket->messages()->max('id');
    customer($this->ana)->post('/app/tickets', ['workspace_id' => null, 'category' => 'secret-category', 'subject' => 'x', 'body' => 'x'])->assertSessionHasNoErrors();
    expect(signed())->toBe(['Admin']);
    inTheOffice();
    desk($this->sara)->patch("/admin{$page}", ['assignee_id' => $this->rina->id])->assertSessionHasNoErrors();
    expect(signed())->toBe(['Admin']);
    desk($this->rina)->post("/admin{$page}/answer", ['body' => 'x', 'seen' => $seen()])->assertSessionHasNoErrors();
    expect(signed())->toBe(['Acme']);
    customer($this->ana)->post("/app{$page}/reply", ['body' => 'x'])->assertSessionHasNoErrors();
    expect(signed())->toBe(['Admin']);
    inTheOffice();
    desk($this->rina)->post("/admin{$page}/answer", ['body' => 'x', 'seen' => $seen()])->assertSessionHasNoErrors();
    signed();
    $this->travel(5)->days();
    $this->artisan('tickets:tick')->assertSuccessful()->run();
    expect(signed())->toBe(['Acme']);
});
