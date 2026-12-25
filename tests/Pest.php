<?php

declare(strict_types=1);

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use Spatie\Permission\Models\Permission;
use Sunrice\Account\Facades\Account;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Panels;
use Sunrice\Saas\Workspaces\Member;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspace;
use Sunrice\Saas\Workspaces\Workspaces;
use Sunrice\Tickets\Conversation;
use Sunrice\Tickets\Staff\Colleagues;
use Sunrice\Tickets\Tests\BareTestCase;
use Sunrice\Tickets\Tests\Concurrency\ConcurrencyTestCase;
use Sunrice\Tickets\Tests\Sales;
use Sunrice\Tickets\Tests\SingleTenantTestCase;
use Sunrice\Tickets\Tests\TestCase;
use Sunrice\Tickets\Ticket;
use Sunrice\Tickets\TicketSettings;
use Workbench\App\Models\User;

$on = function () {
    Notification::fake(); // The mails of Sunrice SaaS take longer than a small test.
    Storage::fake('local');
    settings();
    Sales::noLimits();
};
pest()->extend(TestCase::class)->beforeEach($on)->in('Customer', 'Feature', 'Staff');
pest()->extend(SingleTenantTestCase::class)->beforeEach($on)->in('SingleTenant');
pest()->extend(BareTestCase::class)->in('Bare');
pest()->extend(ConcurrencyTestCase::class)->beforeEach(fn () => Notification::fake())->in('Concurrency');

/** What staff decide about tickets: on, unless it says otherwise. */
function settings(array $values = []): void
{
    (new TicketSettings)->fill(['tickets' => true, ...$values])->save();
}

/** Someone with a verified address: ana@example.com for "Ana". */
function user(string $name, array $attributes = []): User
{
    static $password = null; // Made once: that is slow on purpose.

    return User::query()->create(['name' => $name, 'email' => Str::slug($name).'@example.com', 'password' => $password ??= Hash::make('secret-pass'), 'email_verified_at' => now(), ...$attributes]);
}

function workspaces(): Workspaces
{
    return app(Workspaces::class);
}

/** Lets someone in the way they get in: invited by the owner, and accepted. */
function admit(User $user, Workspace $workspace, Role $role = Role::Member): Member
{
    $invitation = workspaces()->invite($workspace->owner, $workspace, $user->email, $role);
    workspaces()->accept($user, $invitation->plainToken);

    return $invitation;
}

/** Hands a workspace over the way it is done: offered to a member, and taken over by them. */
function transfer(Workspace $workspace, Member $to): void
{
    workspaces()->offer($workspace->owner, $workspace, $to->id);
    workspaces()->takeOver(User::query()->findOrFail($to->fresh()->user_id), $workspace->fresh());
}

/** A ticket as somebody opens it, about this workspace or their own account. */
function ticket(User $opener, ?Workspace $workspace = null, string $subject = 'Export fails', string $body = 'It stops at half.', array $files = []): Ticket
{
    return app(Conversation::class)->open($opener, ['workspace_id' => $workspace?->id, 'subject' => $subject, 'body' => $body, 'files' => $files]);
}

/** What is looked up once for each request is looked up again. */
function nextRequest(): void
{
    app()->forgetInstance(Colleagues::class);
}

/** A customer may have been here before, and in their panel nobody has a permission. */
function inTheOffice(): void
{
    nextRequest();
    app()->instance(Panel::class, Panels::default());
    app('auth')->shouldUse('web');
}

/** Somebody who may open the panel of staff, and has these permissions too. */
function staff(string $name, string ...$permissions): User
{
    inTheOffice();
    foreach (['sunrice.access', ...$permissions] as $permission) {
        Permission::findOrCreate($permission);
    }

    return user($name)->givePermissionTo('sunrice.access', ...$permissions);
}

/** The colleague who does what a test doesn't look at, in the panel of staff. */
function colleague(): User
{
    inTheOffice();

    return User::query()->firstWhere('email', 'secret-colleague@example.com') ?? staff('secret-colleague', 'tickets.view', 'tickets.answer');
}

function answer(Ticket $ticket, string $body = 'Try again now.', array $files = []): void
{
    app(Conversation::class)->answer(colleague(), $ticket, $body, $ticket->messages()->max('id'), $files);
    $ticket->refresh();
}

function picture(string $name = 'screen.png', int $width = 8, int $height = 8): UploadedFile
{
    return UploadedFile::fake()->image($name, $width, $height);
}

function pdf(string $name = 'letter.pdf'): UploadedFile
{
    return UploadedFile::fake()->createWithContent($name, "%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF");
}

/** What staff keep for themselves: a note, a priority and who does it. */
function note(Ticket $ticket, string $body): void
{
    app(Conversation::class)->note(colleague(), $ticket, $body);
    app(Conversation::class)->arrange(colleague(), $ticket, ['priority' => 1, 'assignee_id' => colleague()->id]);
    $ticket->refresh();
}

/** Somebody in the panel of staff. */
function desk(User $staff): mixed
{
    nextRequest();
    app('auth')->forgetGuards();

    return test()->actingAs($staff, 'web');
}

/** Somebody in the customer panel, in a session that is open from now. */
function customer(?Authenticatable $user): mixed
{
    app('auth')->forgetGuards();

    return $user === null ? test() : test()->actingAs($user, Account::guard());
}

/** What the page is sent. */
function props(TestResponse $response): array
{
    return $response->assertOk()->original->getData()['page']['props'];
}
