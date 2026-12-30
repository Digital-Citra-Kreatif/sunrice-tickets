# Sunrice Tickets

[![Latest version](https://img.shields.io/packagist/v/sunrice/tickets)](https://packagist.org/packages/sunrice/tickets)
[![Tests](https://github.com/Digital-Citra-Kreatif/sunrice-tickets/actions/workflows/tests.yml/badge.svg)](https://github.com/Digital-Citra-Kreatif/sunrice-tickets/actions/workflows/tests.yml)
[![License](https://img.shields.io/packagist/l/sunrice/tickets)](LICENSE)

Support tickets for apps on [Sunrice SaaS](https://github.com/Digital-Citra-Kreatif/sunrice-saas). Customers ask in their panel, staff answer in theirs, and both get a mail that there is something to read.

![A ticket as staff see it: the conversation with files, the answer, an internal note, and who the customer is](art/staff.png)

- **Customers** open a ticket about a workspace or their own account, reply, send files and close it. The form says who else can read it.
- **Staff** see who waits longest first, search and filter, answer and go on to the next one, write internal notes, and set who does what and how urgent it is.
- **Files:** pictures are drawn again, so nothing hidden in them is kept. A PDF only leaves as a download. All are on a private disk.
- **Mails** say that there is something new, and never what. One for a turn, in the language of who reads it, and to staff one in ten minutes for replies in the same ticket.
- **Closing by itself**, some days after the last answer, and never without a mail two days before.
- **English and Indonesian**, light and dark, and all of it on a phone.

<img src="art/customer.png" width="320" alt="A ticket as a customer sees it on a phone">

## Requirements

PHP 8.4 or later in the 8.x series with DOM, Laravel 13 and these Sunrice packages:

- [Admin](https://packagist.org/packages/sunrice/admin) `^0.8.26`
- [SaaS](https://packagist.org/packages/sunrice/saas) `^0.4.3`
- [Notifications](https://packagist.org/packages/sunrice/notifications) `^0.1.2`
- [Account](https://packagist.org/packages/sunrice/account) `^0.3.16` for customer sign-in

PHP needs GD or Imagick for pictures. MySQL or MariaDB for an app with customers. No Node: the pages come built.

Tickets are between customers and staff, so they exist in multi-tenant only.

## Adding it to an app on Sunrice SaaS

Does the app have both panels already? Then this is all of it. If not, begin with [a new app](#from-nothing).

```bash
composer require sunrice/tickets
```

Wrap the staff panel in `Tickets::staff()`, around what is there:

```php
use Sunrice\Tickets\Tickets;

return Tickets::staff(Saas::staff($panel)->path('admin'));
```

Add the plugin to the customer panel, in `configure()`:

```php
use Sunrice\Tickets\TicketsCustomerPlugin;

$panel->path('app')->plugin(TicketsCustomerPlugin::make());
```

Then:

```bash
php artisan migrate
php artisan sunrice:assets
```

And [turn it on](#turning-it-on).

## Optional choices on a new ticket

An app can add one or more selectors. For example, an owner can choose a related service in the selected workspace. The [working example](workbench/app/RelatedService.php) uses the workbench's services table and its own `services.view` permission. [The tests](tests/Feature/FieldsTest.php) exercise both panels.

After updating, run `php artisan migrate` and `php artisan sunrice:assets`. Implement [TicketSelect](src/TicketSelect.php) in your app and register it in `config/sunrice-tickets.php`. The container resolves each class.

```php
return [
    'fields' => ['service' => App\Tickets\RelatedService::class],
];
```

- Use a stable field name beginning with a lowercase letter, followed by lowercase letters, digits or underscores. Never reuse a name or choice key for a different purpose.
- `label()` returns localized plain text, for example `__('Related service')`. Add `"Related service": "Layanan terkait"` to your app's Indonesian dictionary.
- `options($customer, $workspaceId, $ownerId)` returns a small map of nonempty stable keys to plain text. Return only records this customer can see in that workspace and under that owner. For **My account** the workspace is null and the owner is the opener. Return an empty array to hide a field.
- The form asks for options for the account and each accessible workspace. Switching workspace clears the choices. When the customer sends `fields[service]`, the server checks it against fresh options inside the opening transaction. Use a fresh database query and keep it free of side effects. Empty choices are optional and unregistered fields are ignored.
- Customer details ask for options again using the current viewer and the owner recorded at opening. Staff details first require `tickets.view`, then call `forStaff($viewer, $workspaceId, $ownerId, $key)`. Check your own permission and the record's current workspace and ownership. Return a plain text value or null to omit it. Both methods must account for transfers and removed records.

Only keys are saved. If access ends, a service disappears or the registration is removed, the conversation remains readable without the field. The keys stay out of lists, detail props and mail. Removing the opener clears the selections even if the app has stopped registering them.

## From nothing

A new Laravel app with both panels. More about each package is in its own README.

### 1. The packages

```bash
composer require sunrice/tickets sunrice/account
```

Give the user model roles, by adding `HasRoles` to the traits it has:

```php
// app/Models/User.php
use Spatie\Permission\Traits\HasRoles;

use HasFactory, HasRoles, Notifiable;
```

### 2. The two panels

Staff:

```php
<?php
// app/Providers/AdminPanelProvider.php

namespace App\Providers;

use Sunrice\Account\AccountPlugin;
use Sunrice\Account\Admin\AccountUserResource;
use Sunrice\Admin\Panel;
use Sunrice\Admin\PanelProvider;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Tickets\Tickets;

final class AdminPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return Tickets::staff(
            Saas::staff($panel)
                ->path('admin')
                ->brand('Acme')
                ->userResource(AccountUserResource::class)
                ->plugin(AccountPlugin::make()),
        );
    }
}
```

Customers:

```php
<?php
// app/Providers/CustomerPanelProvider.php

namespace App\Providers;

use Sunrice\Admin\Panel;
use Sunrice\Tickets\TicketsCustomerPlugin;

final class CustomerPanelProvider extends \Sunrice\Saas\CustomerPanelProvider
{
    protected function configure(Panel $panel): void
    {
        $panel->path('app')->brand('Acme')->plugin(TicketsCustomerPlugin::make());
    }
}
```

And both in the list:

```php
<?php
// bootstrap/providers.php

return [
    App\Providers\AdminPanelProvider::class,
    App\Providers\AppServiceProvider::class,
    App\Providers\CustomerPanelProvider::class,
];
```

### 3. Installing

Tickets need customers. Set this in `.env`, and `APP_URL` to the address of the app:

```ini
SUNRICE_MULTI_TENANT=true
```

```bash
php artisan sunrice:install --roles
php artisan account:install
php artisan saas:on
```

The first command also asks for the first member of staff. You can make one later with `php artisan sunrice:make-admin`.

Mails are sent by a queue, so keep `php artisan queue:work` running while you try it. Customers verify their address with a link in a mail, and a new Laravel app only writes mails to `storage/logs/laravel.log`: set up a [mailer](https://laravel.com/docs/mail), or take the link from there.

## Turning it on

Tickets are off until somebody turns them on: sign in at `/admin`, go to **Settings → Tickets**, and switch on "Customers can open tickets". Customers then have **Help** in their panel, and staff have **Tickets**.

| Setting | To begin with | |
|---|---|---|
| Customers can open tickets | off | Off again: nobody finds the pages, no mail goes out and nothing closes. All tickets are kept |
| Categories | none | One per line. Without any, the form doesn't ask |
| Text above the form | none | For example when you answer |
| Files in tickets | on | |
| Email for new tickets | none | For new tickets and replies in one that nobody handles. Without one the dashboard still says it |
| Days until a ticket closes | 7 | After your last answer, 3 to 90 |
| Days to reopen | 14 | How long a reply opens a closed ticket again. 0: never |

### Who may do what

A super admin can do everything. No other role gets anything by itself: give these in **Roles**.

| Permission | |
|---|---|
| `tickets.view` | Read all tickets, with the notes and the name of the customer's plan |
| `tickets.answer` | Answer, close, write notes, and set category, priority and who does it. Needs `tickets.view` too |
| `tickets.settings.tickets` | The settings |

A customer sees the tickets they opened, while they belong to the workspace. The owner of a workspace also sees those that others opened in it while they were the owner. Admins and other members of the workspace don't, and a new owner doesn't see what is from before them.

### Email notifications

Tickets requires `sunrice/notifications:^0.1.2`. On upgrade, pause workers and run `php artisan migrate` and `php artisan sunrice:assets` before serving the new pages. Restart long-running workers with the new code. Keep the application key unchanged for encrypted rules and pending deliveries. Jobs already queued as `TicketMail` finish with their original copy. Old answer jobs still check their original counters. New answers use separate cache keys and supersede old jobs. Leave the cache intact. Until the rules table exists, the five existing notices use the old queue path only with the default notification context. With a custom context the job fails for retry after migration. A disabled or failed rule never triggers that fallback.

`Tickets::staff()` adds **Settings → Email notifications** to the staff panel in multi-tenant mode, reusing the plugin if already present. Grant `notifications.manage` for the editor and preview. Test mail to yourself, delivery history and retry have separate permissions (`notifications.test`, `notifications.history`, `notifications.retry`). Even with `notifications.route`, ticket rules cannot add addresses, roles or files. Set the desk address in **Settings → Tickets**.

| Event | When and who |
|---|---|
| `tickets.staff.opened` | A new ticket goes to the desk |
| `tickets.staff.replied` | A customer starts a new turn. Notify the assignee or the desk, at most once in ten minutes |
| `tickets.staff.assigned` | Another colleague assigns a ticket. Notify the assignee |
| `tickets.customer.answered` | Staff start a turn or answer again after an hour. Notify customer authors who still have access, otherwise the eligible owner |
| `tickets.customer.closing` | The same audience two days before automatic closing. This reminder is locked |
| `tickets.customer.resolved` | Optional. Create an enabled rule to notify that audience when staff or the scheduler close a ticket |

The editor previews English and Indonesian copy with a sample `{ticket}` number and, for reminders, `{day}`. The link, branding and reply instructions come from Tickets at send time. Neither ticket content nor names, service choices, notes or attachments are template values. Staff get the panel language and customers the language of their last message.

Definitions load for web requests, commands and workers. The first matching rule wins per occurrence and recipient. Deliveries start after commit and recheck the ticket, access and destination even on retry. Only pending and failed deliveries can be retried. If several independent installations share a worker, bind `Sunrice\Notifications\Context` to restore and release the correct tenant in `run()`. Drain legacy jobs before changing tenant identifiers. Workspaces within one installation use the existing ticket access rules.

## On the server

- **A queue worker.** It sends the mails.
- **The scheduler:** `* * * * * cd /path/to/app && php artisan schedule:run >> /dev/null 2>&1` in the crontab. The package adds `tickets:tick`, every hour. It also finishes the removal of a person that failed, and cleans up after somebody who was deleted by a query: both after about a day, so that a restore that is half done empties nothing. While it doesn't run nothing closes, and afterwards customers are told again before anything does.
- **A mailer, and `APP_URL`.** Links in mails begin with it.
- **A private disk for files.** It is `local`, in `storage/app/private`. With more than one server it has to be one they share, such as S3. A public disk is refused. Back it up with the database.
- **What PHP takes.** A file can have 5 MB and a message five of them, if `upload_max_filesize` and `post_max_size` allow it: `6M` and `32M` are enough. The page says what fits.
- **After every update:** `php artisan migrate` and `php artisan sunrice:assets`.

For another disk or size:

```bash
php artisan vendor:publish --tag=tickets-config
```

What you leave out of that file keeps its default.

## The test of your app

`Isolation::panel()` of Sunrice SaaS tries every page of the customer panel, and fails for one it has no case for. This package tests its own pages, so say that they are covered:

```php
Isolation::make()
    ->entity('sites', /* … */)
    ->panel(input: [/* … */], covered: ['tickets.*'])
    ->assertIsolated();
```

## Good to know

- **Another address** for Help: `TicketsCustomerPlugin::make()->path('support')`.
- **Texts** in another language, or other words: a line in the app's own `lang/{locale}.json` goes before those of the package.
- **Nothing is deleted.** Tickets close, and stay. The one exception is a person: when an account is anonymized or deleted, the texts and files of the tickets they opened go, and the empty rows stay. That takes the replies of others in those tickets too, also those of the owner of the workspace.
- **Limits** for one customer in an hour: 5 new tickets, 30 messages and 10 files. They are counted in the cache of the app. Use `database` or `redis` for it. With many requests at the same moment `file` can let a few more through, and `database` one or two.
- **A PDF is what the customer sent**, with anything that is in it. Colleagues open one in a browser or a reader that is up to date.
- **Permissions of your own** can't begin with `tickets.`: the staff panel then doesn't start, and says why.
- **Single tenant:** set back to it, the app has no tickets, and keeps the ones there are.
- Not there: chat, answering by mail, articles, scores, an API and tools for AI agents.

## Removing it

1. Take `Tickets::staff()` out of the staff panel, so `Saas::staff($panel)` stays, and `TicketsCustomerPlugin` out of the customer panel. Do this first: without the package, a panel that still names it stops every page and command.
2. `composer remove sunrice/tickets`
3. Delete `public/vendor/sunrice-tickets`, and `config/sunrice-tickets.php` if you published it.

The tables `support_tickets`, `support_messages` and `support_files` stay, and so do the files in the folder `support` of the private disk. From then on nothing empties the tickets of a person who is removed. If you don't need them any more, delete both: the tables in the order files, messages, tickets.

## Security

Did you find a weakness? Please don't open an issue. [Report it privately](https://github.com/Digital-Citra-Kreatif/sunrice-tickets/security/advisories/new).

## Developing

[SPEC.md](SPEC.md) says what it does and why, and [AGENTS.md](AGENTS.md) has the rules and commands for who works on it, person or agent. What changed is in [CHANGELOG.md](CHANGELOG.md).

MIT, see [LICENSE](LICENSE).
