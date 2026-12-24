<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Sunrice\Tickets\Attachment;
use Sunrice\Tickets\Conversation;
use Sunrice\Tickets\State;
use Symfony\Component\HttpKernel\Exception\HttpException;

/** The command, a person who goes, and whoever writes at that moment. */
beforeEach(function () {
    Storage::fake('local');
    $this->ana = user('Ana', ['email' => 'ana@race.example.com']);
    $rina = tap(staff('Rina', 'tickets.view', 'tickets.answer'))->update(['email' => 'rina@race.example.com']);
    $this->ticket = ticket($this->ana);
    app(Conversation::class)->answer($rina, $this->ticket, 'Try again.', $this->ticket->messages()->max('id'));
    $this->since = fn (int $days, ?int $warned = null) => DB::table('support_tickets')->where('id', $this->ticket->id)->update(['turned_at' => now()->subDays($days), 'warned_at' => $warned === null ? null : now()->subDays($warned)]);
    $this->reply = fn () => app(Conversation::class)->reply($this->ana, $this->ticket->id, 'Never mind.', [picture()]);
    // What it answers is thrown, since that is all a second one can tell.
    $this->only = fn (string $does) => fn () => app(Conversation::class)->{$does}($this->ticket->id) || abort(409);
});

it('does each thing once when two commands run at the same time', function (string $does, int $days, ?int $warned) {
    ($this->since)($days, $warned);
    expect($this->during(fn () => app(Conversation::class)->{$does}($this->ticket->id), ($this->only)($does)))->toBe([true, HttpException::class]);
})->with([['warn', 5, null], ['expire', 7, 2]]);

it('closes nothing that the customer just replied to', function () {
    ($this->since)(7, 2);
    expect($this->during($this->reply, ($this->only)('expire')))->toBe([true, HttpException::class])
        ->and($this->ticket->refresh()->state)->toBe(State::Open);
});

it('opens again what closed just before the reply', function () {
    ($this->since)(7, 2);
    expect($this->during(fn () => app(Conversation::class)->expire($this->ticket->id), $this->reply))->toBe([true, 'ok'])
        ->and($this->ticket->refresh()->state)->toBe(State::Open)->and($this->ticket->messages()->count())->toBe(3);
});

it('leaves nothing of somebody who writes while they are removed', function (string $first, string $second, string $result) {
    $this->remove = function (): void {
        DB::transaction(function (): void {
            DB::table('users')->where('id', $this->ana->id)->update(['name' => 'Deleted account']); // As the account does, which has the row first.
            app(Conversation::class)->forget($this->ana->id);
        });
    };
    [$waited, $came] = $this->during($this->{$first}, $this->{$second});
    app(Conversation::class)->dropFiles();
    expect([$waited, $came])->toBe([true, $result])
        ->and($this->ticket->refresh()->subject)->toBeNull()->and($this->ticket->state)->toBe(State::Closed)
        ->and($this->ticket->messages()->whereNotNull('body')->count())->toBe(0)
        ->and(Attachment::query()->whereIn('message_id', $this->ticket->messages()->select('id'))->count())->toBe(0);
})->with([['reply', 'remove', 'ok'], ['remove', 'reply', ValidationException::class]]);
