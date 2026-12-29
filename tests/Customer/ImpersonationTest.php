<?php

declare(strict_types=1);

use Spatie\Permission\Models\Permission;
use Sunrice\Tickets\Http\RefuseImpersonation;
use Sunrice\Tickets\Message;
use Sunrice\Tickets\State;
use Sunrice\Tickets\Tests\TestCase;
use Sunrice\Tickets\Ticket;

/** Everything through the sessions of a browser: nobody is put behind the desk by the test. */
beforeEach(function () {
    $this->artisan('migrate')->assertSuccessful(); // The roles.
    Permission::findOrCreate('sunrice.access');
    $this->rina = user('Rina')->givePermissionTo('sunrice.access'); // A colleague who is a customer too.
    $this->ticket = ticket($this->rina);
    $this->next = function (): TestCase { // The next request finds out again who is signed in.
        app('auth')->forgetGuards();
        auth()->shouldUse('web');

        return $this;
    };
    $this->impersonate = function (): void {
        user('Sue', ['password' => 'Long-enough-42!'])->assignRole('super-admin');
        ($this->next)()->post('/admin/login', ['email' => 'sue@example.com', 'password' => 'Long-enough-42!'])->assertRedirect()->assertSessionHasNoErrors();
        ($this->next)()->post("/admin/users/{$this->rina->id}/actions/impersonate")->assertSessionHasNoErrors();
        expect(session('sunrice.impersonation.target'))->toBe((string) $this->rina->id);
    };
});

it('doesn\'t go along to the customer panel, which has a sign-in of its own', function () {
    ($this->impersonate)();
    ($this->next)()->get("/app/tickets/{$this->ticket->id}")->assertRedirectContains('/account/login');
});

it('lets who signs in there meanwhile read, and write nothing', function () {
    ($this->impersonate)();
    ($this->next)()->post('/account/login', ['email' => 'rina@example.com', 'password' => 'secret-pass'])->assertRedirect()->assertSessionHasNoErrors();
    $url = "/app/tickets/{$this->ticket->id}";

    expect(props(($this->next)()->get('/app/tickets'))['tickets']['rows'])->toHaveCount(1)
        ->and(props(($this->next)()->get('/app/tickets/new'))['impersonating'])->toBeTrue()
        ->and(props(($this->next)()->get($url)))->toMatchArray(['impersonating' => true]);

    foreach (['/app/tickets', "{$url}/reply", "{$url}/close", '/app/tickets/999999/reply'] as $write) {
        ($this->next)()->post($write, ['workspace_id' => null, 'subject' => 'By hand', 'body' => 'By hand'])
            ->assertSessionHasErrors(['body' => 'You are using the panel as someone else, so you can only look.']);
        ($this->next)()->postJson($write, ['workspace_id' => null, 'subject' => 'By hand', 'body' => 'By hand'])->assertUnprocessable();
    }
    expect(Ticket::query()->sole()->state)->toBe(State::Open)->and(Message::query()->count())->toBe(1);
});

it('has a middleware against it on every route that writes', function () {
    $open = array_filter(
        app('router')->getRoutes()->getRoutes(),
        fn ($route): bool => str_starts_with((string) $route->getName(), 'sunrice.customer.tickets.') && $route->methods() !== ['GET', 'HEAD'] && ! in_array(RefuseImpersonation::class, $route->gatherMiddleware(), true),
    );
    expect($open)->toBe([]);
});

it('keeps ticket mail rules read only during impersonation', function () {
    $this->rina->givePermissionTo('notifications.manage');
    ($this->impersonate)();
    $url = '/admin/email-notifications';
    $key = 'system:tickets.staff.opened';
    $rule = props(($this->next)()->get($url))['rules'][$key];
    ($this->next)()->postJson($url, ['action' => 'save', 'key' => $key, 'rule' => [...$rule, 'enabled' => false]])->assertClientError();
    expect(props(($this->next)()->get($url))['rules'][$key]['enabled'])->toBeTrue();
});
