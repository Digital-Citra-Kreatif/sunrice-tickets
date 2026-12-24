<?php

declare(strict_types=1);

use Illuminate\Validation\ValidationException;
use Sunrice\Tickets\Conversation;
use Sunrice\Tickets\Message;
use Sunrice\Tickets\Ticket;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

beforeEach(function () {
    [$this->olga, $this->ana] = array_map(fn (string $name) => user($name, ['email' => strtolower($name).'@race.example.com']), ['Olga', 'Ana']);
    $this->workspace = workspaces()->create($this->olga, 'Bakery');
    $this->row = admit($this->ana, $this->workspace);
    $this->ticket = ticket($this->ana, $this->workspace);
    $this->remove = fn () => workspaces()->remove($this->olga, $this->workspace, $this->row->id);
    $this->reply = fn () => app(Conversation::class)->reply($this->ana, $this->ticket->id, 'One more thing.');
    $this->said = fn (): int => Message::query()->where('ticket_id', $this->ticket->id)->count();
});

it('has a reply that came before a removal', function () {
    expect($this->during($this->reply, $this->remove))->toBe([true, 'ok'])
        ->and(($this->said)())->toBe(2)->and($this->workspace->roleOf($this->ana))->toBeNull();
});

it('refuses a reply that came after a removal, also when it waited for it', function () {
    expect($this->during($this->remove, $this->reply))->toBe([true, NotFoundHttpException::class])
        ->and(($this->said)())->toBe(1);
});

it('refuses a new ticket in a workspace that removes them', function () {
    expect($this->during($this->remove, fn () => ticket($this->ana, $this->workspace)))->toBe([true, ValidationException::class])
        ->and(Ticket::query()->where('opener_id', $this->ana->id)->count())->toBe(1);
});
