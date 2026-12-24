<?php

declare(strict_types=1);

use Illuminate\Validation\ValidationException;
use Sunrice\Tickets\Conversation;
use Sunrice\Tickets\Message;
use Sunrice\Tickets\State;

beforeEach(function () {
    $at = fn (string $name): array => ['email' => strtolower($name).'@race.example.com'];
    $this->ana = user('Ana', $at('Ana'));
    [$rina, $sara] = array_map(fn (string $name) => tap(staff($name, 'tickets.view', 'tickets.answer'))->update($at($name)), ['Rina', 'Sara']);
    $this->ticket = ticket($this->ana);
    $seen = $this->ticket->messages()->max('id'); // Both have the page open.
    $answer = fn ($staff, string $body) => fn () => app(Conversation::class)->answer($staff, $this->ticket, $body, $seen);
    [$this->rinas, $this->saras] = [$answer($rina, 'By Rina'), $answer($sara, 'By Sara')];
    $this->reply = fn () => app(Conversation::class)->reply($this->ana, $this->ticket->id, 'Never mind.');
    $this->said = fn (): array => Message::query()->where('ticket_id', $this->ticket->id)->orderBy('id')->pluck('body')->all();
});

it('sends one of two answers from the same page', function () {
    expect($this->during($this->rinas, $this->saras))->toBe([true, ValidationException::class])
        ->and(($this->said)())->toBe(['It stops at half.', 'By Rina']);
});

it('sends no answer to who just wrote something else', function () {
    expect($this->during($this->reply, $this->rinas))->toBe([true, ValidationException::class])
        ->and(($this->said)())->toBe(['It stops at half.', 'Never mind.']);
});

it('has a reply that came during an answer, and it is staff\'s turn again', function () {
    expect($this->during($this->rinas, $this->reply))->toBe([true, 'ok'])
        ->and(($this->said)())->toBe(['It stops at half.', 'By Rina', 'Never mind.'])
        ->and($this->ticket->refresh()->state)->toBe(State::Open);
});
