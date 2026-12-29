<?php

declare(strict_types=1);

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Sunrice\Admin\Settings\SettingsStore;
use Sunrice\Tickets\Ticket;
use Sunrice\Tickets\Tickets;

beforeEach(function () {
    $this->ana = user('Ana');
    $this->ticket = ticket($this->ana);
    $this->menu = fn (): array => array_column(array_merge(...array_column(props(customer($this->ana)->get('/app'))['navigation'], 'items')), 'label');
    $this->assertAway = function (): void {
        foreach (['/app/tickets', '/app/tickets/new', "/app/tickets/{$this->ticket->id}"] as $page) {
            customer($this->ana)->get($page)->assertNotFound();
        }
        foreach (['/app/tickets', "/app/tickets/{$this->ticket->id}/reply", "/app/tickets/{$this->ticket->id}/close"] as $write) {
            customer($this->ana)->post($write, ['workspace_id' => null, 'subject' => 'x', 'body' => 'x'])->assertNotFound();
        }
        expect(($this->menu)())->not->toContain('Help')->toContain('Workspaces');
    };
});

it('has nothing while tickets are off, and all of it again after', function () {
    expect(($this->menu)())->toContain('Help');
    settings(['tickets' => false]);
    ($this->assertAway)();
    settings();
    customer($this->ana)->get("/app/tickets/{$this->ticket->id}")->assertOk();
    expect(Ticket::query()->count())->toBe(1);
});

it('is off until somebody turns it on', function () {
    DB::table('sunrice_settings')->delete();
    app()->forgetInstance(SettingsStore::class);
    cache()->flush();
    expect(Tickets::areOn())->toBeFalse();
});

it('leaves the rest of the app alone until migrate has run', function () {
    app()->scoped(Tickets::READY, fn (): bool => false);
    DB::listen(fn ($query) => expect($query->sql)->not->toContain('support_'));
    ($this->assertAway)();
});

it('waits for the fields migration on an existing installation', function () {
    // SQLite rolls this back. ALTER TABLE would commit the test transaction on MySQL.
    DB::statement('alter table support_tickets drop column fields');
    app()->forgetInstance(Tickets::READY);
    expect(Tickets::areOn())->toBeFalse();
    $strict = Model::preventsAccessingMissingAttributes();
    Model::preventAccessingMissingAttributes();
    try {
        $this->ana->delete();
        expect($this->ticket->refresh()->isRemoved())->toBeTrue();
    } finally {
        Model::preventAccessingMissingAttributes($strict);
    }
})->skip(fn () => DB::getDriverName() !== 'sqlite', 'Requires transactional DDL.');
