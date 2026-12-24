<?php

declare(strict_types=1);

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use Sunrice\Account\Facades\Account;
use Sunrice\Saas\Billing\BillingSettings;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Limits\AccessSettings;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\PlanSettings;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Plans\SubscriptionStatus;
use Sunrice\Saas\Workspaces\Member;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspace;
use Sunrice\Saas\Workspaces\Workspaces;
use Sunrice\Tickets\Conversation;
use Sunrice\Tickets\Kind;
use Sunrice\Tickets\State;
use Sunrice\Tickets\Tests\Concurrency\ConcurrencyTestCase;
use Sunrice\Tickets\Tests\SingleTenantTestCase;
use Sunrice\Tickets\Tests\TestCase;
use Sunrice\Tickets\Ticket;
use Sunrice\Tickets\TicketSettings;
use Workbench\App\Models\User;

$on = function () {
    Notification::fake(); // The mails of Sunrice SaaS take longer than a small test.
    settings();
    app(AccessSettings::class)->fill(['freeLimits' => ['workspaces' => null]])->save(); // What a plan has room for isn't asked here.
};
pest()->extend(TestCase::class)->beforeEach($on)->in('Customer', 'Feature');
pest()->extend(SingleTenantTestCase::class)->beforeEach($on)->in('SingleTenant');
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
function ticket(User $opener, ?Workspace $workspace = null, string $subject = 'Export fails', string $body = 'It stops at half.'): Ticket
{
    return app(Conversation::class)->open($opener, ['workspace_id' => $workspace?->id, 'subject' => $subject, 'body' => $body]);
}

/** What staff do, until they have pages of their own. */
function answer(Ticket $ticket, string $body = 'Try again now.'): void
{
    $ticket->messages()->forceCreate(['author_id' => 999, 'kind' => Kind::Staff, 'body' => $body]);
    $ticket->turn(State::Answered)->save();
}

function note(Ticket $ticket, string $body): void
{
    $ticket->messages()->forceCreate(['author_id' => 999, 'kind' => Kind::Note, 'body' => $body]);
    $ticket->forceFill(['priority' => 1, 'assignee_id' => 999])->save();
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

/** A plan to sell. Sunrice SaaS has no public way to make one, or one that is over. */
function product(): Product
{
    return Product::query()->forceCreate(['name' => 'Studio', 'includes' => [], 'monthly_price' => 100_000]);
}

/** Gives this person a plan in this state. */
function subscribe(User $user, SubscriptionStatus $status): void
{
    Subscriptions::start($user->id, product(), Interval::Month)->forceFill(['status' => $status])->save();
}

/** Gives this person an invoice to pay. */
function owe(User $user): void
{
    (new BillingSettings)->fill(['billing' => true, 'sellerName' => 'PT Contoh Jaya', 'sellerAddress' => 'Jalan Melati 5', 'sellerEmail' => 'billing@example.com'])->save();
    (new PlanSettings)->fill(['plans' => true])->save();
    Invoices::issue($user->id, product()->id, Interval::Month, []);
}
