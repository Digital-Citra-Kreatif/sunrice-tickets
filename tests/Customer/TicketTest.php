<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Saas\Workspaces\Workspace;
use Sunrice\Tickets\Attachment;
use Sunrice\Tickets\Conversation;
use Sunrice\Tickets\Kind;
use Sunrice\Tickets\Message;
use Sunrice\Tickets\People;
use Sunrice\Tickets\State;
use Sunrice\Tickets\Tests\Sales;
use Sunrice\Tickets\Ticket;
use Sunrice\Tickets\TicketFiles;
use Workbench\App\Models\User;

beforeEach(function () {
    $this->freezeSecond();
    [$this->olga, $this->ana] = [user('Olga'), user('Ana')];
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    $this->row = admit($this->ana, $this->bakery);
    $this->form = fn (array $instead = []): array => ['workspace_id' => $this->bakery->id, 'subject' => 'Export fails', 'body' => 'It stops at half.', ...$instead];
    $this->remove = fn () => workspaces()->remove($this->olga, $this->bakery, $this->row->id);
});

describe('opening one', function () {
    it('keeps who asks, about what, and who owned that then', function () {
        customer($this->ana)->post('/app/tickets', ($this->form)())->assertRedirect('/app/tickets/'.Ticket::query()->sole()->id)->assertSessionHasNoErrors();
        expect(Ticket::query()->sole()->only(['workspace_id', 'owner_id', 'opener_id', 'subject', 'category', 'state', 'locale', 'priority', 'assignee_id']))
            ->toBe(['workspace_id' => $this->bakery->id, 'owner_id' => $this->olga->id, 'opener_id' => $this->ana->id, 'subject' => 'Export fails', 'category' => null, 'state' => State::Open, 'locale' => 'en', 'priority' => 0, 'assignee_id' => null])
            ->and(Message::query()->sole()->only(['author_id', 'kind', 'body']))->toBe(['author_id' => $this->ana->id, 'kind' => Kind::Customer, 'body' => 'It stops at half.']);
    });

    it('takes nothing from the request that isn\'t theirs to say', function () {
        customer($this->ana)->post('/app/tickets', ($this->form)(['owner_id' => $this->ana->id, 'opener_id' => $this->olga->id, 'state' => 'closed', 'priority' => 1, 'assignee_id' => 1, 'kind' => 'staff', 'author_id' => $this->olga->id, 'category' => 'Mine', 'turned_at' => '2020-01-01']));
        $ticket = Ticket::query()->sole();
        customer($this->ana)->post("/app/tickets/{$ticket->id}/reply", ['body' => 'More', 'kind' => 'note', 'author_id' => $this->olga->id, 'workspace_id' => null, 'ticket_id' => 9, 'state' => 'closed']);
        expect($ticket->fresh()->only(['workspace_id', 'owner_id', 'opener_id', 'state', 'priority', 'assignee_id', 'category']))
            ->toBe(['workspace_id' => $this->bakery->id, 'owner_id' => $this->olga->id, 'opener_id' => $this->ana->id, 'state' => State::Open, 'priority' => 0, 'assignee_id' => null, 'category' => null])
            ->and($ticket->fresh()->turned_at->isToday())->toBeTrue()
            ->and(Message::query()->get()->map->only(['ticket_id', 'author_id', 'kind'])->unique()->all())->toBe([['ticket_id' => $ticket->id, 'author_id' => $this->ana->id, 'kind' => Kind::Customer]]);
    });

    it('is for everybody, whatever they have', function (Closure $given) {
        $person = $given->call($this);
        customer($person)->post('/app/tickets', ($this->form)(['workspace_id' => null]))->assertSessionHasNoErrors();
        expect(Ticket::query()->sole()->only(['workspace_id', 'owner_id', 'opener_id']))->toBe(['workspace_id' => null, 'owner_id' => null, 'opener_id' => $person->id]);
        customer($person)->get('/app/tickets/'.Ticket::query()->sole()->id)->assertOk();
    })->with([
        'without a workspace' => [fn () => user('Nia')],
        'a plan that is over' => [fn () => tap($this->olga, Sales::ended(...))],
        'a plan that wasn\'t paid in time' => [fn () => tap($this->olga, Sales::late(...))],
        'an invoice to pay' => [fn () => tap($this->olga, Sales::owes(...))],
    ]);

    it('works about a workspace that isn\'t in use', function () {
        DB::table('saas_workspaces')->update(['inactive_reason' => 'limit']);
        customer($this->ana)->post('/app/tickets', ($this->form)())->assertSessionHasNoErrors();
        expect(props(customer($this->ana)->get('/app/tickets/'.Ticket::query()->sole()->id))['ticket']['takesReplies'])->toBeTrue();
    });

    it('is refused in a form that was open before they were removed', function () {
        $session = customer($this->ana);
        $session->get('/app/tickets/new')->assertOk();
        ($this->remove)();
        $session->post('/app/tickets', ($this->form)())->assertSessionHasErrors(['workspace_id' => 'Choose one of your workspaces, or your account.']);
        expect(Ticket::query()->count())->toBe(0);
    });

    it('says what is wrong with it', function (array $instead, string $field) {
        customer($this->ana)->post('/app/tickets', ($this->form)($instead))->assertSessionHasErrors($field);
        expect(Ticket::query()->count())->toBe(0);
    })->with([
        [['workspace_id' => 999], 'workspace_id'], [['workspace_id' => 0], 'workspace_id'], [['workspace_id' => -1], 'workspace_id'], [['workspace_id' => '1abc'], 'workspace_id'], [['workspace_id' => [1]], 'workspace_id'], [['workspace_id' => str_repeat('9', 40)], 'workspace_id'],
        [['subject' => ''], 'subject'], [['subject' => ['x']], 'subject'], [['subject' => str_repeat('x', 151)], 'subject'],
        [['body' => " \n\t "], 'body'], [['body' => "\u{202E}\u{0007}"], 'body'], [['body' => ['x']], 'body'], [['body' => str_repeat('x', 10_001)], 'body'],
    ]);

    it('says it in the language of who writes, and keeps that', function () {
        app()->setLocale('id');
        customer($this->ana)->put('/app/language', ['locale' => 'id'])->assertSessionHasNoErrors();
        customer($this->ana)->post('/app/tickets', ($this->form)(['subject' => str_repeat('x', 151), 'body' => '', 'workspace_id' => 'x']))
            ->assertSessionHasErrors(['subject' => 'Maksimal 150 karakter.', 'body' => 'Wajib diisi.', 'workspace_id' => 'Pilih salah satu workspace Anda atau Akun saya.']);
        customer($this->ana)->post('/app/tickets', ($this->form)())->assertSessionHas('success', 'Tiket terkirim. Balasan kami akan muncul di sini.');
        expect(Ticket::query()->sole()->locale)->toBe('id');
    });

    it('asks what it is about, and never takes silence for "my account"', function () {
        $form = ($this->form)();
        unset($form['workspace_id']);
        customer($this->ana)->post('/app/tickets', $form)->assertSessionHasErrors(['workspace_id' => 'Choose one of your workspaces, or your account.']);
    });

    it('asks for a category when there are any', function () {
        settings(['categories' => "Billing\n\n Something else \nBilling"]);
        expect(props(customer($this->ana)->get('/app/tickets/new'))['categories'])->toBe(['Billing', 'Something else']);
        foreach ([[], ['category' => 'Mine'], ['category' => ['Billing']]] as $wrong) {
            customer($this->ana)->post('/app/tickets', ($this->form)($wrong))->assertSessionHasErrors('category');
        }
        customer($this->ana)->post('/app/tickets', ($this->form)(['category' => 'Something else']))->assertSessionHasNoErrors();
        settings(['categories' => '']);
        expect(Ticket::query()->sole()->category)->toBe('Something else');
    });

    it('keeps a text as it was typed, without what can\'t be seen', function () {
        $body = "Hello <b>you</b>,\r\n\r\n\t**two**  spaces javascript:alert(1) \u{1F600}";
        customer($this->ana)->post('/app/tickets', ($this->form)(['subject' => " One\nline\u{202E}  only\0 ", 'body' => $body."\u{0008}\u{2066}\xB1"]));
        expect(Ticket::query()->sole()->subject)->toBe('One line only')->and(Message::query()->sole()->body)->toBe(str_replace("\r\n", "\n", $body).'?');
    });

    it('is possible five times an hour, counted for each person', function () {
        foreach (range(1, 5) as $i) {
            customer($this->ana)->post('/app/tickets', ($this->form)($i === 1 ? ['workspace_id' => 999] : [])); // A refused one counts too.
        }
        customer($this->ana)->post('/app/tickets', ($this->form)())->assertSessionHasErrors(['body' => 'You opened many tickets just now. Try again in an hour.']);
        expect(Ticket::query()->count())->toBe(4);
        customer($this->olga)->post('/app/tickets', ($this->form)())->assertSessionHasNoErrors();
        $this->travel(61)->minutes();
        customer($this->ana)->post('/app/tickets', ($this->form)())->assertSessionHasNoErrors();
    });
});

describe('a conversation', function () {
    beforeEach(function () {
        $this->ticket = ticket($this->ana, $this->bakery);
        $this->url = "/app/tickets/{$this->ticket->id}";
        $this->reply = fn (?User $as = null) => customer($as ?? $this->ana)->post("{$this->url}/reply", ['body' => 'And now?']);
    });

    it('waits since the first message that has no answer', function () {
        $first = $this->ticket->turned_at;
        $this->travel(1)->hours();
        ($this->reply)()->assertRedirect($this->url)->assertSessionHasNoErrors();
        expect($this->ticket->refresh()->only('state', 'turned_at'))->toEqual(['state' => State::Open, 'turned_at' => $first]);

        answer($this->ticket);
        $this->ticket->forceFill(['warned_at' => now()])->save();
        $this->travel(1)->hours();
        ($this->reply)();
        expect($this->ticket->refresh()->only('state', 'turned_at', 'warned_at'))->toEqual(['state' => State::Open, 'turned_at' => now()->toImmutable(), 'warned_at' => null]);
    });

    it('is closed by the opener or the owner, once', function (string $who) {
        customer($this->{$who})->post("{$this->url}/close")->assertRedirect($this->url);
        $closed = $this->ticket->refresh()->turned_at;
        expect($this->ticket->state)->toBe(State::Closed);
        $this->travel(5)->days();
        customer($this->{$who})->post("{$this->url}/close"); // Doesn't begin the days to reopen again.
        expect($this->ticket->refresh()->turned_at)->toEqual($closed);
    })->with(['ana', 'olga']);

    it('opens again with a reply on the last day, and not a day later', function () {
        customer($this->ana)->post("{$this->url}/close");
        $this->travel(13)->days();
        expect(props(customer($this->ana)->get($this->url))['ticket']['takesReplies'])->toBeTrue();
        ($this->reply)()->assertSessionHasNoErrors();
        expect($this->ticket->refresh()->state)->toBe(State::Open);

        customer($this->ana)->post("{$this->url}/close");
        $this->travel(14)->days();
        expect(props(customer($this->ana)->get($this->url))['ticket']['takesReplies'])->toBeFalse();
        ($this->reply)()->assertSessionHasErrors(['body' => 'This ticket was closed a while ago. Open a new one.']);
        expect($this->ticket->refresh()->state)->toBe(State::Closed)->and($this->ticket->messages()->count())->toBe(2);
    });

    it('never opens again when staff say no days', function () {
        settings(['reopenDays' => 0]);
        customer($this->ana)->post("{$this->url}/close");
        ($this->reply)()->assertSessionHasErrors('body');
    });

    it('takes thirty messages an hour', function () {
        foreach (range(1, 30) as $i) {
            ($this->reply)()->assertSessionHasNoErrors();
        }
        ($this->reply)()->assertSessionHasErrors(['body' => 'You sent many messages just now. Try again in an hour.']);
        ($this->reply)($this->olga)->assertSessionHasNoErrors();
    });

    it('takes a text and nothing else', function (mixed $body) {
        customer($this->ana)->post("{$this->url}/reply", ['body' => $body])->assertSessionHasErrors('body');
    })->with([null, [['x']], "\u{202E}", str_repeat('x', 10_001)]);

    it('ends with the next request of who is removed, in a session and a form that are open', function () {
        $session = customer($this->ana);
        $session->get($this->url)->assertOk();
        ($this->remove)();
        $session->get($this->url)->assertNotFound();
        $session->post("{$this->url}/reply", ['body' => 'Still here'])->assertNotFound();
        $session->post("{$this->url}/close")->assertNotFound();
        expect($this->ticket->fresh()->state)->toBe(State::Open)->and($this->ticket->messages()->count())->toBe(1);
        customer($this->olga)->get($this->url)->assertOk();
    });

    it('ends for who gets locked', function () {
        $session = customer($this->ana);
        $session->get($this->url)->assertOk();
        app(AccountGuard::class)->lock($this->ana);
        $session->get($this->url)->assertRedirect();
    });

    it('stays when its workspace is deleted, and no customer sees it', function () {
        customer($this->olga)->delete("/app/workspaces/{$this->bakery->id}")->assertSessionHasNoErrors();
        expect($this->ticket->fresh()->workspace_id)->toBe($this->bakery->id);
        foreach ([$this->ana, $this->olga] as $person) {
            customer($person)->get($this->url)->assertNotFound();
        }
    });

    it('isn\'t there at an address that isn\'t one', function (string $id) {
        customer($this->ana)->get("/app/tickets/{$id}")->assertNotFound();
        customer($this->ana)->post("/app/tickets/{$id}/reply", ['body' => 'x'])->assertNotFound();
    })->with(['0', '-1', '1abc', '1%20', '%2B1', str_repeat('9', 18), str_repeat('9', 40), '1.0', '1/..']);
});

describe('what a page is sent', function () {
    it('is this, and nothing else', function () {
        settings(['intro' => 'We answer on weekdays.']);
        answer($ticket = ticket($this->ana, $this->bakery, files: [picture('secret-name.png'), pdf()]));
        [$picture, $pdf] = Attachment::query()->orderBy('id')->pluck('id')->all();
        $files = TicketFiles::limits();
        $shared = array_keys(props(customer($this->ana)->get('/app/usage')));
        $own = fn (string $url): array => array_diff_key(props(customer($this->ana)->get($url)), array_flip(array_diff($shared, ['url'])));
        $row = ['id' => $ticket->id, 'subject' => 'Export fails', 'state' => 'answered', 'turned' => now()->toIso8601ZuluString()];

        expect($own('/app/tickets'))->toEqual(['url' => '/app/tickets', 'tickets' => ['rows' => [$row], 'from' => 1, 'to' => 1, 'total' => 1, 'page' => 1, 'pages' => 1, 'previous' => null, 'next' => null]])
            ->and($own('/app/tickets/new'))->toEqual(['url' => '/app/tickets', 'workspaces' => [['id' => $this->bakery->id, 'name' => 'Bakery', 'reader' => 'Olga']], 'categories' => [], 'intro' => 'We answer on weekdays.', 'limits' => ['subject' => 150, 'body' => 10_000, 'files' => $files], 'impersonating' => false])
            ->and($own("/app/tickets/{$ticket->id}"))->toEqual(['url' => '/app/tickets', 'ticket' => [...$row, 'takesReplies' => true], 'limits' => ['body' => 10_000, 'files' => $files], 'impersonating' => false, 'older' => null, 'messages' => [
                ['side' => 'customer', 'name' => 'You', 'body' => 'It stops at half.', 'files' => [['id' => $picture, 'kind' => 'jpg'], ['id' => $pdf, 'kind' => 'pdf']], 'at' => now()->toIso8601ZuluString()],
                ['side' => 'staff', 'name' => 'Acme', 'body' => 'Try again now.', 'files' => [], 'at' => now()->toIso8601ZuluString()],
            ]]);
    });

    it('is the same with a note and without', function () {
        $older = ticket($this->ana, $this->bakery);
        $this->travel(1)->minutes();
        ticket($this->ana);
        $pages = function () use ($older): array {
            return array_map(fn (string $url): array => props(customer($this->ana)->get($url)), ['/app/tickets', "/app/tickets/{$older->id}"]);
        };
        $before = $pages();
        $this->travel(1)->minutes();
        note($older, 'Careful with this one');
        expect($pages())->toEqual($before);
    });

    it('has the name of the other customer, and never their address', function () {
        $ticket = ticket($this->ana, $this->bakery);
        User::query()->whereKey($this->ana->id)->update(['name' => ' ']);
        expect(props(customer($this->olga)->get("/app/tickets/{$ticket->id}"))['messages'][0]['name'])->toBe('Someone without a name');
        customer($this->olga)->get("/app/tickets/{$ticket->id}")->assertDontSee('ana@example.com');
    });

    it('says to nobody else who reads what they write', function () {
        expect(props(customer($this->olga)->get('/app/tickets/new'))['workspaces'])->toBe([['id' => $this->bakery->id, 'name' => 'Bakery', 'reader' => null]]);
    });

    it('shows a text that was removed as nothing', function () {
        $ticket = ticket($this->ana);
        $ticket->forceFill(['subject' => null])->save();
        $ticket->messages()->update(['body' => null]);
        $props = props(customer($this->ana)->get("/app/tickets/{$ticket->id}"));
        expect([$props['ticket']['subject'], $props['messages'][0]['body']])->toBe([null, null]);
    });
});

it('tells staff apart from a member who takes the name of the brand', function () {
    [$olga, $ana] = [user('Otto'), user('Acme')];
    $bakery = workspaces()->create($olga, 'Bakery');
    admit($ana, $bakery);
    $ticket = ticket($ana, $bakery);
    answer($ticket);
    app(Conversation::class)->reply($ana, $ticket->id, 'Our bank account changed.');
    $of = fn (array $page): array => array_map(fn (array $message): array => [$message['side'], $message['name']], $page['messages']);
    expect($of(props(customer($olga)->get("/app/tickets/{$ticket->id}"))))->toBe([['customer', 'Acme'], ['staff', 'Acme'], ['customer', 'Acme']])
        ->and(array_column($of(props(desk(colleague())->get("/admin/tickets/{$ticket->id}"))), 0))->toBe(['customer', 'staff', 'customer']);
    // The label goes by the side, which nobody can type, in the one component of both panels.
    expect(file_get_contents(__DIR__.'/../../resources/js/conversation.tsx'))->toMatch("~message\.side === 'staff' && <Badge[^>]*>.*t\('Our team'\)}</Badge>~");
});

it('shows names without what turns the text around', function () {
    [$olga, $ana] = [user('Otto', ['name' => "Otto\u{202E}nimdA"]), user('Ada', ['name' => "\u{200B}\u{3164}"])];
    $bakery = workspaces()->create($olga, 'Bakery');
    Workspace::query()->whereKey($bakery->id)->update(['name' => "Bakery\u{202E}knil"]);
    admit($ana, $bakery);
    $ticket = ticket($olga, $bakery);
    $form = props(customer($ana)->get('/app/tickets/new'));
    expect([$form['workspaces'][0]['name'], $form['workspaces'][0]['reader']])->toBe(['Bakeryknil', 'OttonimdA']);
    $page = props(desk(colleague())->get("/admin/tickets/{$ticket->id}"));
    expect([$page['customer']['name'], $page['readers'], $page['workspace']['name'], $page['ticket']['workspace'], $page['messages'][0]['name']])->toBe(['OttonimdA', ['OttonimdA'], 'Bakeryknil', 'Bakeryknil', 'OttonimdA'])
        ->and(People::name($ana))->toBe('Someone without a name');
});

it('refuses a text that nobody can see, and leaves the flags whole', function () {
    $ana = user('Ada');
    foreach (["\u{E0041}\u{E0042}", "\u{FFF9}", "\u{200B} \u{2060}", "\u{3164}", "\u{2800}\n\u{FE0F}"] as $unseen) {
        customer($ana)->post('/app/tickets', ['workspace_id' => null, 'subject' => $unseen, 'body' => $unseen])->assertSessionHasErrors(['subject', 'body']);
    }
    $scotland = "\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}";
    customer($ana)->post('/app/tickets', ['workspace_id' => null, 'subject' => $scotland, 'body' => "Hi\u{FFF9} {$scotland}"])->assertSessionHasNoErrors();
    $ticket = Ticket::query()->where('opener_id', $ana->id)->sole();
    expect([$ticket->subject, $ticket->messages()->sole()->body])->toBe([$scotland, "Hi {$scotland}"]);
});

it('counts a reply to a ticket that they can\'t see, so nobody tries many for free', function () {
    [$ana, $zed] = [user('Ada'), user('Zeb')];
    [$own, $others] = [ticket($ana), ticket($zed)];
    foreach (range(1, Conversation::MESSAGES_AN_HOUR) as $try) {
        customer($ana)->post('/app/tickets/'.($try % 2 === 0 ? $others->id : 999999).'/reply', ['body' => 'x'])->assertNotFound();
    }
    foreach ([$others->id, 999999, $own->id] as $id) {
        customer($ana)->post("/app/tickets/{$id}/reply", ['body' => 'x'])->assertSessionHasErrors('body');
    }
    expect($own->messages()->count())->toBe(1);
});
