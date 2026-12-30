<?php

declare(strict_types=1);

use Sunrice\Tickets\State;
use Sunrice\Tickets\Ticket;

beforeEach(function () {
    $this->freezeSecond();
    $this->rina = staff('Rina', 'tickets.view', 'tickets.answer');
    [$this->ana, $this->ben] = [user('Ana Wijaya'), user('Ben')];
    $this->bakery = workspaces()->create($this->ben, 'Bakery');
    $make = function (string $subject, $opener, $workspace = null): Ticket {
        $this->travel(1)->hours();

        return ticket($opener, $workspace, $subject);
    };
    // The first waits longest.
    $this->first = $make('First', $this->ana);
    $this->second = $make('Second', $this->ben, $this->bakery);
    $this->third = $make('Third', $this->ana);
    settings(['categories' => "Billing\nTechnical"]);
    $this->list = fn (string $query = ''): array => array_column(props(desk($this->rina)->get("/admin/tickets{$query}"))['tickets']['rows'], 'subject');
    $this->write = fn (string $method, Ticket $ticket, string $path, array $form) => desk($this->rina)->{$method}("/admin/tickets/{$ticket->id}{$path}", $form)->assertSessionHasNoErrors();
});

it('starts with who waits longest, and only an answer or a new turn moves a ticket', function () {
    expect(($this->list)())->toBe(['First', 'Second', 'Third']);

    $this->travel(1)->hours();
    ($this->write)('post', $this->first, '/note', ['note' => 'Wait for Budi.']);
    ($this->write)('patch', $this->first, '', ['priority' => -1]);
    ($this->write)('patch', $this->third, '', ['priority' => 1, 'assignee_id' => $this->rina->id, 'category' => 'Billing']);
    customer($this->ana)->post("/app/tickets/{$this->first->id}/reply", ['body' => 'Hello?'])->assertSessionHasNoErrors();
    expect(($this->list)())->toBe(['First', 'Second', 'Third']);

    answer($this->first);
    expect(($this->list)())->toBe(['Second', 'Third']);
    $this->travel(1)->minutes();
    customer($this->ana)->post("/app/tickets/{$this->first->id}/reply", ['body' => 'Still broken'])->assertSessionHasNoErrors();
    expect(($this->list)())->toBe(['Second', 'Third', 'First']);
});

it('says how many wait and since when, whatever the filters say', function () {
    $props = props(desk($this->rina)->get('/admin/tickets?who=me'));
    expect($props['tickets']['rows'])->toBe([])->and($props['waiting'])->toBe(['count' => 3, 'since' => $this->first->turned_at->toIso8601ZuluString()]);
});

it('has a line for each', function () {
    ($this->write)('patch', $this->second, '', ['priority' => 1, 'assignee_id' => $this->rina->id, 'category' => 'Billing']);
    expect(props(desk($this->rina)->get('/admin/tickets'))['tickets']['rows'][1])->toBe([
        'id' => $this->second->id, 'subject' => 'Second', 'state' => 'open', 'turned' => $this->second->turned_at->toIso8601ZuluString(),
        'category' => 'Billing', 'priority' => 1, 'customer' => 'Ben', 'workspace' => 'Bakery', 'assignee' => 'Rina',
    ])->and(props(desk($this->rina)->get('/admin/tickets'))['tickets']['rows'][0]['workspace'])->toBeNull();
    workspaces()->delete($this->ben, $this->bakery);
    expect(props(desk($this->rina)->get('/admin/tickets'))['tickets']['rows'][1]['workspace'])->toBe('Deleted workspace');
});

it('filters', function () {
    $sara = staff('Sara', 'tickets.view', 'tickets.answer');
    ($this->write)('patch', $this->first, '', ['assignee_id' => $sara->id, 'category' => 'Billing']);
    ($this->write)('patch', $this->second, '', ['assignee_id' => $this->rina->id, 'priority' => 1]);
    answer($this->third);

    expect(($this->list)('?who=me'))->toBe(['Second'])
        ->and(($this->list)('?who=nobody'))->toBe([])
        ->and(($this->list)('?priority=1'))->toBe(['Second'])
        ->and(($this->list)('?priority=0'))->toBe(['First'])
        ->and(($this->list)('?category=Billing'))->toBe(['First'])
        ->and(($this->list)('?state=answered'))->toBe(['Third'])
        ->and(($this->list)('?state=closed'))->toBe([])
        ->and(($this->list)('?state=all'))->toBe(['First', 'Second', 'Third']);

    $sara->revokePermissionTo('tickets.answer'); // Then what Sara had is nobody's.
    expect(($this->list)('?who=nobody'))->toBe(['First'])->and(props(desk($this->rina)->get('/admin/tickets'))['tickets']['rows'][0]['assignee'])->toBeNull();

    foreach (['who=x', 'priority=2', 'state=x', 'category[]=x', 'search[]=x'] as $wrong) {
        desk($this->rina)->get("/admin/tickets?{$wrong}")->assertSessionHasErrors();
    }
});

it('counts what is behind each tab, with the same search and filters', function () {
    ($this->write)('patch', $this->first, '', ['priority' => 1]);
    answer($this->second);
    $this->third->turn(State::Closed)->save();
    $counts = fn (string $query = ''): array => props(desk($this->rina)->get("/admin/tickets{$query}"))['counts'];

    expect($counts())->toBe(['open' => 1, 'answered' => 1, 'closed' => 1, 'all' => 3])
        ->and($counts('?state=closed'))->toBe(['open' => 1, 'answered' => 1, 'closed' => 1, 'all' => 3])
        ->and($counts('?priority=1'))->toBe(['open' => 1, 'answered' => 0, 'closed' => 0, 'all' => 1])
        ->and($counts('?search=wijaya&state=open'))->toBe(['open' => 1, 'answered' => 0, 'closed' => 1, 'all' => 2])
        ->and($counts('?search=nothing'))->toBe(['open' => 0, 'answered' => 0, 'closed' => 0, 'all' => 0]);
});

it('says which lines of how many a page shows', function () {
    $shown = fn (string $query = ''): array => array_intersect_key(props(desk($this->rina)->get("/admin/tickets{$query}"))['tickets'], ['from' => 0, 'to' => 0, 'total' => 0]);

    expect($shown())->toBe(['from' => 1, 'to' => 3, 'total' => 3])->and($shown('?state=closed'))->toBe(['from' => null, 'to' => null, 'total' => 0]);
});

it('finds by number, subject, name and address, in every state, and never by what is in a message', function () {
    note($this->second, 'secret-note');
    $this->third->turn(State::Closed)->save();

    expect(($this->list)("?search={$this->third->id}"))->toBe(['Third'])
        ->and(($this->list)("?search=%23{$this->second->id}"))->toBe(['Second'])
        ->and(($this->list)('?search=wijaya'))->toBe(['First', 'Third'])
        ->and(($this->list)('?search=ben@example'))->toBe(['Second'])
        ->and(($this->list)('?search=irs'))->toBe(['First'])
        ->and(($this->list)('?search=wijaya&state=open'))->toBe(['First']);
    foreach (['secret-note', 'It stops', '%25', '_', '!', str_repeat('9', 19)] as $nothing) {
        expect(($this->list)("?search={$nothing}"))->toBe([], $nothing);
    }
});
