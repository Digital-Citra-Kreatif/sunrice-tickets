<?php

declare(strict_types=1);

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
});
