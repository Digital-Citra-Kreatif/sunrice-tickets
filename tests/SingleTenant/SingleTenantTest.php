<?php

declare(strict_types=1);

use Spatie\Permission\Models\Role;
use Sunrice\Tickets\CustomerTickets;
use Sunrice\Tickets\Kind;
use Sunrice\Tickets\State;
use Sunrice\Tickets\Ticket;
use Sunrice\Tickets\Tickets;

it('has no tickets for anybody in single tenant, and keeps those there are', function () {
    $ana = user('Ana');
    $ticket = (new Ticket)->turn(State::Open)->forceFill(['opener_id' => $ana->id, 'locale' => 'en', 'subject' => 'Export fails']);
    $ticket->save();
    $ticket->messages()->forceCreate(['author_id' => $ana->id, 'kind' => Kind::Customer, 'body' => 'It stops.']);

    expect(Tickets::areOn())->toBeFalse()->and(app(CustomerTickets::class)->of($ana)->count())->toBe(0)->and(Ticket::query()->count())->toBe(1);
    foreach (['/app', '/app/tickets', "/app/tickets/{$ticket->id}"] as $page) {
        $this->actingAs($ana, 'account')->get($page)->assertNotFound();
    }
    app('auth')->forgetGuards();
    $this->get('/admin/login')->assertOk();

    // Nothing of it with staff either, whoever asks.
    $sue = user('Sue')->assignRole(Role::findOrCreate('super-admin'));
    foreach (['/admin/tickets', "/admin/tickets/{$ticket->id}", '/admin/settings/tickets'] as $page) {
        desk($sue)->get($page)->assertNotFound();
    }
    desk($sue)->get('/admin')->assertOk()->assertDontSee('tickets');
});

it('still removes what somebody wrote before it was single tenant', function () {
    $ana = user('Ana');
    $ticket = (new Ticket)->turn(State::Open)->forceFill(['opener_id' => $ana->id, 'locale' => 'en', 'subject' => 'Export fails']);
    $ticket->save();
    $ticket->messages()->forceCreate(['author_id' => $ana->id, 'kind' => Kind::Customer, 'body' => 'It stops.']);
    $ana->delete();
    expect([$ticket->refresh()->subject, $ticket->messages()->sole()->body])->toBe([null, null]);
});
