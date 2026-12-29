<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role as StaffRole;
use Sunrice\Admin\Activity\Activity;
use Sunrice\Admin\Panel;
use Sunrice\Tickets\Attachment;
use Sunrice\Tickets\Http\RefuseImpersonation;

/*
 * Who of staff may do what, asked of the server as a browser does. The button
 * that isn't there says nothing about that.
 */

beforeEach(function () {
    $this->ticket = ticket(user('Ana'), files: [picture()]);
    settings(['categories' => 'Billing']);
    note($this->ticket, 'secret-note');
    $this->url = "/admin/tickets/{$this->ticket->id}";
    /** Each request, right in every way. */
    $this->requests = [
        'list' => ['get', '/admin/tickets', []],
        'read' => ['get', $this->url, []],
        'file' => ['get', "{$this->url}/files/".Attachment::query()->sole()->id, []],
        'answer' => ['post', "{$this->url}/answer", ['body' => 'Try again.', 'seen' => $this->ticket->messages()->max('id')]],
        'note' => ['post', "{$this->url}/note", ['note' => 'Knows a lot.']],
        'close' => ['post', "{$this->url}/close", ['seen' => $this->ticket->messages()->max('id')]],
        'category' => ['patch', $this->url, ['category' => 'Billing']],
        'priority' => ['patch', $this->url, ['priority' => -1]],
        'assignee' => ['patch', $this->url, ['assignee_id' => null]],
        'see the settings' => ['get', '/admin/settings/tickets', []],
        'settings' => ['put', '/admin/settings/tickets', ['tickets' => true, 'categories' => 'Other', 'intro' => '', 'reopenDays' => 3, 'files' => true, 'closeDays' => 7, 'address' => '']],
    ];
    $this->state = fn (): string => (string) json_encode([DB::table('support_tickets')->get(), DB::table('support_messages')->get(), DB::table('sunrice_settings')->get()]);
});

it('lets everybody do what the specification says, and nothing else', function (array $permissions, array $may) {
    $rina = in_array('super-admin', $permissions, true)
        ? staff('Rina')->assignRole(StaffRole::findOrCreate('super-admin'))
        : staff('Rina', ...$permissions);

    foreach ($this->requests as $name => [$method, $url, $form]) {
        DB::beginTransaction();
        $before = ($this->state)();
        $response = desk($rina)->from('/admin')->{$method}($url, $form);
        $changed = ($this->state)() !== $before;
        DB::rollBack();

        $allowed = in_array($name, $may, true);
        $method === 'get' && $allowed ? $response->assertOk() : expect($response->status())->toBe($allowed ? 302 : 403, $name);
        $allowed && $response->assertSessionHasNoErrors();
        expect($changed)->toBe($allowed && $method !== 'get', $name);
        $allowed || $response->assertDontSee('secret-note')->assertDontSee('Export fails');
    }
})->with(function () {
    $see = ['list', 'read', 'file'];
    $answer = [...$see, 'answer', 'note', 'close', 'category', 'priority', 'assignee'];
    $settings = ['see the settings', 'settings'];

    return [
        'nothing' => [[], []],
        'other permissions' => [['saas.customers.view', 'saas.workspaces.view', 'sunrice.users.view'], []],
        'view' => [['tickets.view'], $see],
        'answer without view' => [['tickets.answer'], []],
        'view and answer' => [['tickets.view', 'tickets.answer'], $answer],
        'only the settings' => [['tickets.settings.tickets'], $settings],
        'settings and answer, without view' => [['tickets.settings.tickets', 'tickets.answer'], $settings],
        'a super admin' => [['super-admin'], [...$answer, ...$settings]],
    ];
});

it('is closed to customers and guests', function () {
    $nia = user('Nia');
    foreach ($this->requests as [$method, $url, $form]) {
        customer($nia)->{$method}($url, $form)->assertRedirect('/admin/login');
        customer(null)->{$method}($url, $form)->assertRedirect('/admin/login');
    }
});

it('asks for both permissions and against impersonating on every route', function () {
    $routes = array_filter(app('router')->getRoutes()->getRoutes(), fn ($route): bool => str_starts_with((string) $route->getName(), 'sunrice.admin.tickets.'));
    expect($routes)->toHaveCount(7);
    foreach ($routes as $route) {
        $writes = $route->methods() !== ['GET', 'HEAD'];
        expect($route->gatherMiddleware())->toContain('can:tickets.view', ...($writes ? ['can:tickets.answer', RefuseImpersonation::class] : []));
    }
});

it('gives its permissions to no role by itself, and an alert when somebody gets them', function () {
    $this->artisan('migrate')->assertSuccessful(); // This makes the permissions, and the next one gives them.
    $this->artisan('sunrice:roles')->assertSuccessful();
    $names = StaffRole::query()->with('permissions')->get()->flatMap(fn (StaffRole $role) => $role->permissions->pluck('name'));
    expect($names)->not->toBeEmpty()->and($names->filter(fn (string $name): bool => str_starts_with($name, 'tickets.') || str_starts_with($name, 'notifications.'))->all())->toBe([])
        ->and(app(Panel::class)->getPrivilegedPermissions())->toContain('tickets.*');
});

it('has a menu item and a notice for who can use them, while tickets are on', function () {
    $see = fn (string $name, string ...$permissions): array => (function (array $props): array {
        return [in_array('Tickets', array_column(array_merge(...array_column($props['navigation'], 'items')), 'label'), true), array_column($props['notices'], 'text')];
    })(props(desk(staff($name, ...$permissions))->get('/admin')));

    expect($see('Rina', 'tickets.view', 'tickets.answer'))->toBe([true, ['1 customer waits for an answer.']])
        ->and($see('Vera', 'tickets.view'))->toBe([true, []])
        ->and($see('Adi', 'tickets.answer'))->toBe([false, []]);
    settings(['categories' => '']);
    ticket(user('Ben'));
    expect($see('Sara', 'tickets.view', 'tickets.answer')[1])->toBe(['2 tickets wait for an answer.']);
    settings(['tickets' => false]);
    expect($see('Tia', 'tickets.view', 'tickets.answer'))->toBe([false, []]);
});

it('finds nothing while tickets are off, says before how many are open, and shows all of it again after', function () {
    $rina = staff('Rina', 'tickets.view', 'tickets.answer', 'tickets.settings.tickets');
    desk($rina)->get('/admin/settings/tickets')->assertOk()->assertSee('Not closed yet: 1.');
    $form = ['tickets' => false, 'categories' => 'Billing', 'intro' => '', 'reopenDays' => 14, 'files' => true, 'closeDays' => 7, 'address' => ''];
    desk($rina)->put('/admin/settings/tickets', $form)->assertSessionHasNoErrors();
    foreach (array_slice($this->requests, 0, 9) as $name => [$method, $url, $data]) {
        expect(desk($rina)->{$method}($url, $data)->status())->toBe(404, $name);
    }
    desk($rina)->put('/admin/settings/tickets', [...$form, 'tickets' => true])->assertSessionHasNoErrors();
    expect(props(desk($rina)->get($this->url))['messages'])->toHaveCount(2)->and(props(desk($rina)->get('/admin/tickets'))['tickets']['total'])->toBe(1);
});

it('takes settings that fit, and notes in the log which ones changed', function (array $wrong, string $field) {
    $rina = staff('Rina', 'tickets.settings.tickets');
    $form = ['tickets' => true, 'categories' => "Billing\nTechnical", 'intro' => 'On weekdays.', 'reopenDays' => 0, 'files' => false, 'closeDays' => 3, 'address' => 'help@example.com'];
    desk($rina)->put('/admin/settings/tickets', [...$form, ...$wrong])->assertSessionHasErrors($field);
    desk($rina)->put('/admin/settings/tickets', $form)->assertSessionHasNoErrors();
    expect(Activity::query()->latest('id')->first()->user_name)->toBe('Rina');
})->with([
    [['categories' => "Fine\n".str_repeat('x', 101)], 'categories'], [['intro' => str_repeat('x', 501)], 'intro'],
    [['reopenDays' => -1], 'reopenDays'], [['reopenDays' => 91], 'reopenDays'], [['reopenDays' => ''], 'reopenDays'],
    [['closeDays' => 2], 'closeDays'], [['closeDays' => 91], 'closeDays'], [['address' => 'help'], 'address'],
]);
