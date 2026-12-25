<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Illuminate\Testing\TestResponse;
use Spatie\Permission\Models\Role;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Tickets\Kind;
use Sunrice\Tickets\State;
use Sunrice\Tickets\Tests\Sales;
use Sunrice\Tickets\Ticket;
use Workbench\App\Models\User;

/** One ticket, and going on to the next. */
beforeEach(function () {
    $this->freezeSecond();
    $this->rina = staff('Rina', 'tickets.view', 'tickets.answer');
    [$this->olga, $this->ana] = [user('Olga'), user('Ana')];
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    $this->member = admit($this->ana, $this->bakery);
    $this->ticket = ticket($this->ana, $this->bakery);
    $this->url = "/admin/tickets/{$this->ticket->id}";
    $this->last = fn (?Ticket $ticket = null): int => (int) ($ticket ?? $this->ticket)->messages()->max('id');
    $this->answer = fn (array $form = [], ?Ticket $ticket = null, string $query = ''): TestResponse => desk($this->rina)->from($this->url)
        ->post('/admin/tickets/'.($ticket ?? $this->ticket)->id."/answer{$query}", ['body' => 'Try again.', 'seen' => ($this->last)($ticket), ...$form]);
    $this->page = fn (string $query = ''): array => props(desk($this->rina)->get($this->url.$query));
});

describe('an answer', function () {
    it('is read by the customer, whose turn it is then', function () {
        $this->travel(1)->hours();
        ($this->answer)()->assertRedirect($this->url)->assertSessionHasNoErrors()->assertSessionHas('success', 'Your answer is sent.');
        $ticket = $this->ticket->refresh();
        expect([$ticket->state, $ticket->turned_at->equalTo(now()), $ticket->assignee_id])->toBe([State::Answered, true, $this->rina->id]);

        $said = props(customer($this->ana)->get("/app/tickets/{$ticket->id}"))['messages'][1];
        expect([$said['side'], $said['name'], $said['body']])->toBe(['staff', 'Acme', 'Try again.']);
    });

    it('opens a closed ticket again, however long ago that was, and begins the days again', function () {
        customer($this->ana)->post("/app/tickets/{$this->ticket->id}/close");
        $this->travel(100)->days();
        ($this->answer)()->assertSessionHasNoErrors();
        $this->travel(1)->days();
        ($this->answer)()->assertSessionHasNoErrors();
        expect($this->ticket->refresh()->state)->toBe(State::Answered)->and($this->ticket->turned_at->equalTo(now()))->toBeTrue();
    });

    it('leaves a ticket with who has it, and takes one of somebody who no longer may answer', function () {
        $sara = staff('Sara', 'tickets.view', 'tickets.answer');
        desk($this->rina)->patch($this->url, ['assignee_id' => $sara->id])->assertSessionHasNoErrors();
        ($this->answer)();
        expect($this->ticket->refresh()->assignee_id)->toBe($sara->id);
        $sara->revokePermissionTo('tickets.view');
        ($this->answer)();
        expect($this->ticket->refresh()->assignee_id)->toBe($this->rina->id);
    });

    it('isn\'t sent when there is something new, and is at the second try', function (Closure $meanwhile) {
        $seen = ($this->last)();
        $meanwhile->call($this);
        $before = $this->ticket->refresh()->getAttributes();
        ($this->answer)(['seen' => $seen])->assertRedirect($this->url)->assertSessionHasErrors(['seen' => 'There is something new in this ticket. Read it, and send your answer again.']);
        expect($this->ticket->refresh()->getAttributes())->toBe($before)->and($this->ticket->messages()->where('body', 'Try again.')->count())->toBe(0);

        $page = ($this->page)(); // What the browser is sent then, with all that is new.
        ($this->answer)(['seen' => end($page['messages'])['id']])->assertSessionHasNoErrors();
        expect($this->ticket->messages()->where('body', 'Try again.')->count())->toBe(1);
    })->with([
        'an answer of a colleague' => [fn () => answer($this->ticket)],
        'a note' => [fn () => note($this->ticket, 'Careful')],
        'a reply' => [fn () => customer($this->ana)->post("/app/tickets/{$this->ticket->id}/reply", ['body' => 'Never mind'])],
    ]);

    it('has to say what was seen', function (mixed $seen) {
        ($this->answer)(['seen' => $seen])->assertSessionHasErrors('seen');
        expect($this->ticket->messages()->count())->toBe(1);
    })->with([null, '', 0, 'x', [[1]], 999_999]);

    it('takes a text and nothing else', function (mixed $body) {
        ($this->answer)(['body' => $body])->assertSessionHasErrors('body');
        desk($this->rina)->post("{$this->url}/note", ['note' => $body])->assertSessionHasErrors('note');
        expect($this->ticket->messages()->count())->toBe(1);
    })->with([null, " \n", [['x']], str_repeat('x', 10_001)]);

    it('isn\'t possible when nobody can read it any more, and the page says so', function (Closure $end, array $readers) {
        expect(($this->page)()['readers'])->toBe(['Olga', 'Ana']);
        $end->call($this);
        expect(($this->page)()['readers'])->toBe($readers);
        $readers === []
            ? ($this->answer)()->assertSessionHasErrors(['body' => 'Nobody of the customer\'s side can read this ticket any more.'])
            : ($this->answer)()->assertSessionHasNoErrors();
        expect($this->ticket->messages()->count())->toBe($readers === [] ? 1 : 2);
        desk($this->rina)->post("{$this->url}/close", ['seen' => ($this->last)()])->assertSessionHasNoErrors();
        expect($this->ticket->refresh()->state)->toBe(State::Closed);
    })->with([
        'the workspace is deleted' => [fn () => workspaces()->delete($this->olga, $this->bakery), []],
        'the opener is removed' => [fn () => workspaces()->remove($this->olga, $this->bakery, $this->member->id), ['Olga']],
        'the workspace goes to another, and the opener leaves' => [function () {
            transfer($this->bakery, admit(user('Tom'), $this->bakery));
            workspaces()->leave($this->ana, $this->bakery->fresh());
        }, []],
    ]);
});

describe('a note', function () {
    it('stays between staff, and changes nothing else', function () {
        $before = $this->ticket->refresh()->getAttributes();
        $this->travel(1)->hours();
        desk($this->rina)->post("{$this->url}/note", ['note' => 'secret-word', 'body' => 'x', 'kind' => 'staff'])->assertSessionHasNoErrors()->assertSessionHas('success', 'Your note is saved. Customers don\'t see it.');
        expect($this->ticket->refresh()->getAttributes())->toBe($before)->and($this->ticket->messages()->latest('id')->first()->kind)->toBe(Kind::Note);
        foreach (['/app/tickets', "/app/tickets/{$this->ticket->id}", '/app/workspaces'] as $page) {
            customer($this->ana)->get($page)->assertDontSee('secret-word');
        }
        expect(collect(($this->page)()['messages'])->last())->toMatchArray(['side' => 'note', 'name' => 'Rina', 'body' => 'secret-word']);
    });

    it('is no answer by the address of one, and the other way round', function () {
        desk($this->rina)->post("{$this->url}/answer", ['note' => 'secret-word', 'seen' => ($this->last)()])->assertSessionHasErrors('body');
        desk($this->rina)->post("{$this->url}/note", ['body' => 'Hello'])->assertSessionHasErrors('note');
        expect($this->ticket->messages()->count())->toBe(1);
    });
});

describe('the next one', function () {
    beforeEach(function () {
        foreach (['second', 'third', 'fourth'] as $name) {
            $this->travel(1)->minutes();
            $this->{$name} = ticket(user($name), subject: $name);
        }
        $this->next = fn (Ticket $ticket, string $query = ''): ?int => props(desk($this->rina)->get("/admin/tickets/{$ticket->id}{$query}"))['next'];
    });

    it('is who waits longest after this one, and then from the top', function () {
        expect(($this->next)($this->ticket))->toBe($this->second->id)
            ->and(($this->next)($this->third))->toBe($this->fourth->id)
            ->and(($this->next)($this->fourth))->toBe($this->ticket->id);
        answer($this->third);
        expect(($this->next)($this->third))->toBe($this->ticket->id)->and(($this->next)($this->second))->toBe($this->fourth->id);
    });

    it('leaves out what a colleague has, unless the filters ask for it', function () {
        desk($this->rina)->patch("/admin/tickets/{$this->second->id}", ['assignee_id' => colleague()->id, 'priority' => 1]);
        desk($this->rina)->patch("/admin/tickets/{$this->fourth->id}", ['assignee_id' => $this->rina->id, 'priority' => 1]);
        expect(($this->next)($this->ticket))->toBe($this->third->id)
            ->and(($this->next)($this->ticket, '?who=me'))->toBe($this->fourth->id)
            ->and(($this->next)($this->ticket, '?priority=1'))->toBe($this->fourth->id)
            ->and(($this->next)($this->ticket, '?who=nobody'))->toBe($this->third->id)
            ->and(($this->next)($this->fourth, '?who=me'))->toBeNull();
    });

    it('comes after an answer that asks for it, with the same filters, until nobody waits', function () {
        ($this->answer)(['next' => true])->assertRedirect("/admin/tickets/{$this->second->id}")->assertSessionHas('success', "Your answer to #{$this->ticket->id} is sent. This is the next one.");
        // The third is skipped, and comes at the end.
        ($this->answer)(['next' => true], $this->third)->assertRedirect("/admin/tickets/{$this->fourth->id}");
        ($this->answer)(['next' => true], $this->fourth, '?who=nobody')->assertRedirect("/admin/tickets/{$this->second->id}?who=nobody");
        ($this->answer)(['next' => true], $this->second, '?who=nobody')->assertRedirect('/admin/tickets?who=nobody')->assertSessionHas('success', 'Your answer is sent. That was the last one.');
        expect(Ticket::query()->where('state', State::Open)->count())->toBe(0);
    });

    it('doesn\'t come when the answer wasn\'t sent', function () {
        ($this->answer)(['next' => true, 'seen' => 0])->assertRedirect($this->url);
    });
});

it('is closed by staff once they have read all of it', function () {
    $seen = ($this->last)();
    customer($this->ana)->post("/app/tickets/{$this->ticket->id}/reply", ['body' => 'One more thing']);
    desk($this->rina)->post("{$this->url}/close", ['seen' => $seen])->assertSessionHasErrors(['seen' => 'There is something new in this ticket. Read it before you close it.']);
    expect($this->ticket->refresh()->state)->toBe(State::Open);

    desk($this->rina)->post("{$this->url}/close", ['seen' => ($this->last)()])->assertSessionHasNoErrors();
    $closed = $this->ticket->refresh()->turned_at;
    $this->travel(1)->days();
    desk($this->rina)->post("{$this->url}/close", ['seen' => ($this->last)()])->assertSessionHasNoErrors();
    expect($this->ticket->refresh()->state)->toBe(State::Closed)->and($this->ticket->turned_at)->toEqual($closed);
});

it('is arranged with what there is to choose', function () {
    settings(['categories' => 'Billing']);
    $viewer = staff('Vera', 'tickets.view');
    foreach ([['category' => 'Mine'], ['category' => ['x']], ['priority' => 2], ['priority' => null], ['priority' => 'high'], ['assignee_id' => $viewer->id], ['assignee_id' => $this->ana->id], ['assignee_id' => 999]] as $wrong) {
        desk($this->rina)->patch($this->url, $wrong)->assertSessionHasErrors(array_key_first($wrong));
    }
    desk($this->rina)->patch($this->url, ['category' => 'Billing', 'priority' => '1', 'assignee_id' => $this->rina->id, 'state' => 'closed', 'subject' => 'x', 'workspace_id' => null, 'opener_id' => 1])->assertSessionHasNoErrors();
    expect($this->ticket->refresh()->only('category', 'priority', 'assignee_id', 'state', 'subject', 'workspace_id', 'opener_id'))
        ->toBe(['category' => 'Billing', 'priority' => 1, 'assignee_id' => $this->rina->id, 'state' => State::Open, 'subject' => 'Export fails', 'workspace_id' => $this->bakery->id, 'opener_id' => $this->ana->id]);

    settings(['categories' => 'Other']); // The one it has can stay, and only there.
    expect(($this->page)()['categories'])->toBe(['Other', 'Billing']);
    desk($this->rina)->patch($this->url, ['category' => 'Billing'])->assertSessionHasNoErrors();
    desk($this->rina)->patch($this->url, ['category' => null])->assertSessionHasNoErrors();
    desk($this->rina)->patch($this->url, ['category' => 'Billing'])->assertSessionHasErrors('category');
});

it('offers colleagues who may answer now', function () {
    staff('Vera', 'tickets.view');
    staff('Adam', 'tickets.answer');
    $sara = staff('Sara', 'tickets.view', 'tickets.answer');
    staff('Tia', 'tickets.view', 'tickets.answer')->revokePermissionTo('sunrice.access');
    user('Sue')->assignRole(Role::findOrCreate('super-admin'));
    expect(($this->page)()['colleagues'])->toBe([
        ['id' => $this->rina->id, 'name' => 'Rina', 'you' => true], ['id' => $sara->id, 'name' => 'Sara', 'you' => false],
        ['id' => User::query()->firstWhere('name', 'Sue')->id, 'name' => 'Sue', 'you' => false],
    ]);
});

it('looks colleagues up once for a page, and only among who has the permission', function () {
    Role::findOrCreate('desk')->givePermissionTo('sunrice.access', 'tickets.view', 'tickets.answer');
    $sara = user('Sara')->assignRole('desk');
    $asked = [];
    DB::listen(function ($query) use (&$asked): void {
        str_contains($query->sql, 'model_has_') && $asked[] = $query->sql;
    });
    expect(array_column(($this->page)('?who=nobody')['colleagues'], 'id'))->toBe([$this->rina->id, $sara->id]);
    $lookups = array_filter($asked, fn (string $sql): bool => preg_match('/^select .model_id. from .model_has_/', $sql) === 1);
    expect($lookups)->toHaveCount(2)->and(array_filter($asked, fn (string $sql): bool => str_contains($sql, 'exists (select * from "model_has_') || str_contains($sql, 'exists (select * from `model_has_')))->toBe([]);
});

it('shows the last hundred messages, and older ones when they are asked for', function () {
    $row = fn (int $number, Kind $kind): array => ['ticket_id' => $this->ticket->id, 'author_id' => $this->ana->id, 'kind' => $kind->value, 'body' => "{$kind->value} {$number}", 'created_at' => now()];
    DB::table('support_messages')->insert(array_map(fn (int $number): array => $row($number, Kind::Customer), range(2, 100)));
    DB::table('support_messages')->insert($row(1, Kind::Note));
    $shown = fn (array $page): array => [count($page['messages']), $page['messages'][0]['body'], end($page['messages'])['body'], $page['older']];
    $help = fn (string $query = ''): array => props(customer($this->ana)->get("/app/tickets/{$this->ticket->id}{$query}"));

    expect($shown(($this->page)()))->toBe([100, 'customer 2', 'note 1', 200])
        ->and($shown(($this->page)('?messages=200')))->toBe([101, 'It stops at half.', 'note 1', null])
        ->and($shown($help()))->toBe([100, 'It stops at half.', 'customer 100', null]); // Nothing tells that there is a note.

    DB::table('support_messages')->insert(array_map(fn (int $number): array => $row($number, Kind::Customer), range(101, 201)));
    expect($shown($help()))->toBe([100, 'customer 102', 'customer 201', 200])
        ->and($shown($help('?messages=200')))->toBe([200, 'customer 2', 'customer 201', 300])
        ->and($shown($help('?messages=300')))->toBe([201, 'It stops at half.', 'customer 201', null]);
    foreach (['-1', 'x', str_repeat('9', 30)] as $odd) {
        expect(end($help("?messages={$odd}")['messages'])['body'])->toBe('customer 201');
    }
    ($this->answer)()->assertSessionHasNoErrors();
});

it('says who it is about, with the plan of the owner, and of the person for an own ticket', function () {
    Sales::plan($this->olga, 'Studio');
    Sales::plan($this->ana, 'Starter');
    $page = ($this->page)();
    expect([$page['customer']['name'], $page['customer']['email'], $page['workspace']['name'], $page['owner']['name'], $page['plan']])->toBe(['Ana', 'ana@example.com', 'Bakery', 'Olga', 'Studio']);

    $own = ticket($this->ana, subject: 'My account');
    $page = props(desk($this->rina)->get("/admin/tickets/{$own->id}"));
    expect([$page['workspace'], $page['owner'], $page['plan'], array_column($page['others'], 'subject')])->toBe([null, null, 'Starter', ['Export fails']]);

    $olgas = ticket($this->olga, $this->bakery);
    $page = props(desk($this->rina)->get("/admin/tickets/{$olgas->id}"));
    expect([$page['owner'], $page['plan']])->toBe([null, 'Studio']);

    $none = ticket(user('Nia'));
    expect(props(desk($this->rina)->get("/admin/tickets/{$none->id}"))['plan'])->toBeNull();
    customer($this->ana)->get("/app/tickets/{$this->ticket->id}")->assertDontSee('Studio')->assertDontSee('Starter');
});

it('links to the pages of Sunrice SaaS for who may open them', function () {
    $links = fn ($staff): array => (fn (array $page): array => [$page['customer']['url'], $page['workspace']['url'], $page['owner']['url']])(props(desk($staff)->get($this->url)));
    expect($links($this->rina))->toBe([null, null, null])
        ->and($links($customers = staff('Cara', 'tickets.view', 'saas.customers.view')))->toBe(["/admin/saas/customers/{$this->ana->id}", null, "/admin/saas/customers/{$this->olga->id}"])
        ->and($links($workspaces = staff('Wina', 'tickets.view', 'saas.workspaces.view')))->toBe([null, "/admin/saas/workspaces/{$this->bakery->id}", null]);
    desk($customers)->get("/admin/saas/customers/{$this->ana->id}")->assertOk();
    desk($workspaces)->get("/admin/saas/workspaces/{$this->bakery->id}")->assertOk();
});

it('leaves a line in the log about each thing, without a text', function () {
    settings(['categories' => 'secret-category']);
    $this->ticket->forceFill(['subject' => 'secret-subject'])->save();
    ($this->answer)(['body' => 'secret-answer']);
    desk($this->rina)->post("{$this->url}/note", ['note' => 'secret-note']);
    desk($this->rina)->patch($this->url, ['category' => 'secret-category', 'assignee_id' => null]);
    desk($this->rina)->patch($this->url, ['category' => 'secret-category']); // Changes nothing.
    desk($this->rina)->post("{$this->url}/close", ['seen' => ($this->last)()]);
    ($this->answer)(['seen' => 0]); // Isn't sent.

    $lines = Activity::query()->where('subject_type', 'ticket')->orderBy('id')->get();
    expect($lines->map(fn (Activity $line): array => [$line->user_name, $line->action, $line->subject_label, $line->properties['changed'] ?? null])->all())->toBe([
        ['Rina', 'answered', "Ticket #{$this->ticket->id}", null],
        ['Rina', 'wrote a note on', "Ticket #{$this->ticket->id}", null],
        ['Rina', 'updated', "Ticket #{$this->ticket->id}", ['category', 'assignee']],
        ['Rina', 'closed', "Ticket #{$this->ticket->id}", null],
    ])->and($lines->toJson())->not->toContain('secret-');
});

it('isn\'t there at an address that isn\'t one', function (string $id) {
    desk($this->rina)->get("/admin/tickets/{$id}")->assertNotFound();
    desk($this->rina)->post("/admin/tickets/{$id}/answer", ['body' => 'x', 'seen' => 1])->assertNotFound();
    desk($this->rina)->get('/admin/tickets/999999')->assertNotFound();
})->with(['0', '-1', '1abc', str_repeat('9', 18), str_repeat('9', 40)]);

it('has two buttons that wait for an answer to send, and a label for a note that can be read', function () {
    $pages = __DIR__.'/../../resources/js';
    expect(substr_count((string) file_get_contents("{$pages}/pages/Staff/Show.tsx"), 'disabled={unready}'))->toBe(2)
        ->and((string) file_get_contents("{$pages}/conversation.tsx"))->toMatch('~<Badge variant="warning" className="tickets:text-amber-800 ~');
});
