<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Tests\Customer;

use Closure;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\ViewErrorBag;
use Inertia\Inertia;
use PHPUnit\Framework\Assert;
use RuntimeException;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role as StaffRole;
use Sunrice\Account\Facades\Account;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Saas\Workspaces\Member;
use Sunrice\Saas\Workspaces\Role;
use Sunrice\Saas\Workspaces\Workspace;
use Sunrice\Tickets\Attachment;
use Sunrice\Tickets\Conversation;
use Sunrice\Tickets\Kind;
use Sunrice\Tickets\Ticket;
use Sunrice\Tickets\TicketsCustomerPlugin;
use Workbench\App\Models\User;

/**
 * Everybody asks everything: the pages and the writes of customers, about
 * each ticket there is and one there isn't. An answer is compared as a whole.
 * Each has a text that says from which ticket it is.
 */
final class Walk
{
    private const MISSING = 999_999;

    /** Every route of the plugin, by what is asked of it. One that is missing here fails the test. */
    private const LISTS = ['index' => 'GET', 'create' => 'GET'];

    private const ABOUT_ONE = ['show' => 'GET', 'reply' => 'POST', 'close' => 'POST'];

    private const ABOUT_A_FILE = ['file' => 'GET'];

    private const OPENS = ['store' => 'POST'];

    public readonly User $olga;

    public readonly User $ana;

    public readonly Workspace $bakery;

    private readonly Workspace $harbour;

    private readonly Member $row;

    /** @var array<string, Ticket> */
    private array $tickets;

    public function __construct()
    {
        [$this->olga, $this->ana, $otto] = [user('Olga'), user('Ana'), user('Otto')];
        $this->bakery = workspaces()->create($this->olga, 'Bakery');
        $this->harbour = workspaces()->create($otto, 'Harbour');
        $this->row = admit($this->ana, $this->bakery);
        $ruins = workspaces()->create($this->olga, 'Ruins');
        admit($this->ana, $ruins);

        $this->tickets = [
            'workspace' => $this->ticket('workspace', $this->ana, $this->bakery),
            'account' => $this->ticket('account', $this->ana),
            'owners' => $this->ticket('owners', $this->olga, $this->bakery),
            'gone' => $this->ticket('gone', $this->ana, $ruins),
            'theirs' => $this->ticket('theirs', $otto, $this->harbour),
        ];
        workspaces()->delete($this->olga, $ruins);
        test()->get('app'); // Its answer says which version of the pages a browser has.
    }

    /** @return list<string> */
    public static function routes(): array
    {
        return array_keys([...self::LISTS, ...self::OPENS, ...self::ABOUT_ONE, ...self::ABOUT_A_FILE]);
    }

    /**
     * What happened, then who asks, which tickets they see, and the
     * workspaces they can open one in. Null for who doesn't get in.
     *
     * @return array<string, Closure(self): array{User|null, list<string>, list<string>|null}>
     */
    public static function people(): array
    {
        $transferred = function (self $walk): User {
            transfer($walk->bakery, admit($tom = user('Tom'), $walk->bakery));
            $walk->tickets['since'] = $walk->ticket('since', $walk->ana, $walk->bakery->fresh());

            return $tom;
        };
        $removed = fn (self $walk) => workspaces()->remove($walk->olga, $walk->bakery, $walk->row->id);

        return [
            'the opener, who is a member' => fn (self $walk): array => [$walk->ana, ['workspace', 'account'], ['Bakery']],
            'the owner, who was that when they were opened' => fn (self $walk): array => [$walk->olga, ['workspace', 'owners'], ['Bakery']],
            'the new owner after a transfer' => fn (self $walk): array => [$transferred($walk), ['since'], ['Bakery']],
            'the owner before, who is a workspace admin now' => function (self $walk) use ($transferred): array {
                $transferred($walk);

                return [$walk->olga, ['owners'], ['Bakery']];
            },
            'the owner after a transfer and back' => function (self $walk) use ($transferred): array {
                $transferred($walk);
                transfer($walk->bakery->fresh(), Member::query()->where('user_id', $walk->olga->id)->sole());

                return [$walk->olga, ['workspace', 'owners'], ['Bakery']];
            },
            'a workspace admin' => function (self $walk): array {
                admit($adi = user('Adi'), $walk->bakery, Role::Admin);

                return [$adi, [], ['Bakery']];
            },
            'another member' => function (self $walk): array {
                admit($mia = user('Mia'), $walk->bakery);

                return [$mia, [], ['Bakery']];
            },
            'an opener who was removed' => function (self $walk) use ($removed): array {
                $removed($walk);

                return [$walk->ana, ['account'], []];
            },
            'an opener who left' => function (self $walk): array {
                workspaces()->leave($walk->ana, $walk->bakery);

                return [$walk->ana, ['account'], []];
            },
            'an opener who is invited again and has not accepted' => function (self $walk) use ($removed): array {
                $removed($walk);
                workspaces()->invite($walk->olga, $walk->bakery, $walk->ana->email);

                return [$walk->ana, ['account'], []];
            },
            'an opener who is a member again' => function (self $walk) use ($removed): array {
                $removed($walk);
                admit($walk->ana, $walk->bakery);

                return [$walk->ana, ['workspace', 'account'], ['Bakery']];
            },
            'the owner of another workspace' => fn (self $walk): array => [$walk->harbour->owner, ['theirs'], ['Harbour']],
            'a member of another workspace' => function (self $walk): array {
                admit($max = user('Max'), $walk->harbour);

                return [$max, [], ['Harbour']];
            },
            'somebody without a workspace' => fn (): array => [user('Nia'), [], []],
            'staff with every permission' => fn (): array => [user('Rina')->givePermissionTo(self::permissions()), [], []],
            'a super admin' => fn (): array => [user('Sue')->assignRole(StaffRole::findOrCreate('super-admin')), [], []],
            'a guest' => fn (): array => [null, [], null],
            'an opener without a verified address' => function (self $walk): array {
                User::query()->whereKey($walk->ana->id)->update(['email_verified_at' => null]);

                return [$walk->ana->fresh(), [], null];
            },
            'an opener who is locked' => function (self $walk): array {
                app(AccountGuard::class)->lock($walk->ana);

                return [$walk->ana->fresh(), [], null];
            },
        ];
    }

    public function as(string $who): void
    {
        [$user, $sees, $in] = self::people()[$who]($this);
        $unseen = array_diff(array_keys($this->tickets), $sees);

        foreach (self::LISTS as $route => $method) {
            $answer = $this->ask($user, $method, $route);
            $this->assertNothingOf($unseen, $answer, "{$route}, read by {$who}");
            Assert::assertSame($in !== null, $answer['ok'], "{$route}, read by {$who}, lets them in or keeps them out wrongly: {$answer['said']}");
            if ($in !== null) {
                $props = $answer['props'];
                $route === 'index'
                    ? Assert::assertEqualsCanonicalizing(array_map(fn (string $name): int => $this->tickets[$name]->id, $sees), array_column($props['tickets']['rows'], 'id'), "The list of {$who} isn't what they see.")
                    : Assert::assertSame($in, array_column($props['workspaces'], 'name'), "The form offers {$who} other workspaces than theirs.");
            }
        }

        foreach (self::OPENS as $route => $method) {
            $open = fn (?int $workspace): array => $this->ask($user, $method, $route, data: ['workspace_id' => $workspace, 'subject' => 'Hello', 'body' => 'Is it me?', ...self::forged()]);
            Assert::assertSame($in !== null, $open(null)['ok'], "{$route}, by {$who}, about their own account.");
            $missing = $open(self::MISSING);
            Assert::assertFalse($missing['ok'], "{$route}, by {$who}, takes a workspace that doesn't exist.");
            foreach ([$this->bakery, $this->harbour] as $workspace) {
                in_array($workspace->name, $in ?? [], true)
                    ? Assert::assertTrue($open($workspace->id)['ok'], "{$route}, by {$who}, refuses their own workspace.")
                    : Assert::assertSame($missing['said'], $open($workspace->id)['said'], "{$route}, by {$who}, tells that a workspace of others exists.");
            }
        }

        foreach (self::ABOUT_ONE as $route => $method) {
            $data = $method === 'GET' ? [] : ['body' => 'And then?', ...self::forged()];
            foreach ([false, true] as $json) {
                $missing = $this->ask($user, $method, $route, self::MISSING, $data, $json);
                $in === null || Assert::assertSame(404, $missing['status']);
                foreach ($this->tickets as $name => $ticket) {
                    $is = "{$route} about \"{$name}\", asked by {$who}".($json ? ' as JSON' : '');
                    $answer = $this->ask($user, $method, $route, $ticket->id, $data, $json);
                    $this->assertNothingOf($unseen, $answer, $is);
                    if (in_array($name, $sees, true)) {
                        Assert::assertTrue($answer['ok'], "{$is}, is refused.");
                    } else {
                        Assert::assertSame($missing['said'], $answer['said'], "{$is}, is answered differently than for one that doesn't exist.");
                        Assert::assertFalse($answer['changed'], "{$is}, changes something.");
                    }
                }
            }
        }

        foreach (self::ABOUT_A_FILE as $route => $method) {
            $missing = array_map(fn (bool $json): string => $this->ask($user, $method, $route, self::MISSING, json: $json, file: self::MISSING)['said'], [false, true]);
            foreach (Attachment::query()->with('message')->get() as $file) {
                $of = array_find_key($this->tickets, fn (Ticket $ticket): bool => $ticket->id === $file->message->ticket_id);
                $kind = $file->message->kind->value;
                // At its own address, and behind each ticket that they do see.
                foreach (array_unique([$of, ...$sees]) as $behind) {
                    foreach ([false, true] as $json) {
                        $is = "{$route} of a {$kind} in \"{$of}\", behind \"{$behind}\", asked by {$who}".($json ? ' as JSON' : '');
                        $answer = $this->ask($user, $method, $route, $this->tickets[$behind]->id, json: $json, file: $file->id);
                        $behind === $of && in_array($of, $sees, true) && $file->message->kind !== Kind::Note
                            ? Assert::assertTrue($answer['ok'], "{$is}, is refused.")
                            : Assert::assertSame($missing[(int) $json], $answer['said'], "{$is}, is answered differently than for one that doesn't exist.");
                    }
                }
            }
        }
    }

    /**
     * What staff do for themselves changes nothing of what somebody is sent:
     * no word, number, time or place in the list.
     */
    public function meanwhile(string $who): void
    {
        [$user, $sees] = self::people()[$who]($this);
        $look = function () use ($user, $sees): array {
            $pages = [];
            foreach (self::LISTS as $route => $method) {
                $pages[$route] = $this->ask($user, $method, $route)['said'];
            }
            foreach ($sees as $name) {
                $pages[$name] = $this->ask($user, 'GET', 'show', $this->tickets[$name]->id)['said'];
            }

            return $pages;
        };
        $before = $look();
        foreach (array_reverse($this->tickets) as $ticket) {
            test()->travel(1)->minutes();
            app(Conversation::class)->note(colleague(), $ticket, 'secret-note');
            app(Conversation::class)->arrange(colleague(), $ticket, ['priority' => -1, 'assignee_id' => null]);
        }
        foreach ($look() as $page => $said) {
            Assert::assertSame($before[$page], $said, "{$page}, read by {$who}, changes with what staff do for themselves.");
        }
    }

    /** What only staff or the server decide. */
    private static function forged(): array
    {
        return ['owner_id' => 1, 'opener_id' => 1, 'author_id' => 1, 'state' => 'closed', 'kind' => 'staff', 'priority' => 1, 'assignee_id' => 1];
    }

    private function ticket(string $name, User $opener, ?Workspace $workspace = null): Ticket
    {
        test()->travel(1)->minutes(); // So the list has an order.
        $ticket = ticket($opener, $workspace, "secret-{$name}", "secret-{$name}", [picture()]);
        Storage::disk('local')->put('note.pdf', '%PDF-1.4');
        $ticket->messages()->forceCreate(['author_id' => $opener->id, 'kind' => Kind::Note, 'body' => 'secret-note'])
            ->files()->forceCreate(['path' => 'note.pdf', 'kind' => 'pdf', 'bytes' => 1]); // Staff can't send one, but the rule doesn't count on that.
        note($ticket, 'secret-note'); // By secret-colleague, who has it then, with a high priority.
        answer($ticket, "secret-{$name}", [pdf()]);

        return $ticket;
    }

    /** @return list<string> */
    private static function permissions(): array
    {
        return array_map(fn (string $name): string => Permission::findOrCreate($name)->name, ['sunrice.access', 'sunrice.users.view', 'saas.workspaces.view', 'tickets.view', 'tickets.answer', 'tickets.settings.tickets']);
    }

    /** @param  array<string>  $unseen */
    private function assertNothingOf(array $unseen, array $answer, string $is): void
    {
        foreach ([...$unseen, 'note', 'colleague'] as $name) {
            Assert::assertStringNotContainsString("secret-{$name}", $answer['said'], "{$is}, shows it.");
        }
        Assert::assertDoesNotMatchRegularExpression('/"(fields|priority|assignee|author|owner|opener|updated|warned)(_\w+|[A-Z]\w*)?":/', $answer['said'], "{$is}, shows a column.");
    }

    /**
     * One request, as a browser that has just signed in. What it changes is undone.
     *
     * @return array{ok: bool, status: int, said: string, props: array<string, mixed>, changed: bool}
     */
    private function ask(?User $user, string $method, string $route, ?int $id = null, array $data = [], bool $json = false, ?int $file = null): array
    {
        app('session.store')->flush();
        app('auth')->forgetGuards();
        Cache::flush(); // The limits of an hour.
        if ($user !== null) {
            auth(Account::guard())->setUser($user);
            auth()->shouldUse(Account::guard());
        }
        $state = fn (): string => (string) json_encode([DB::table('support_tickets')->get(), DB::table('support_messages')->get()]);

        DB::beginTransaction();
        try {
            $before = $state();
            $response = app(Kernel::class)->handle(Request::create(route(TicketsCustomerPlugin::ROUTES.$route, array_filter(['ticket' => $id, 'file' => $file])), $method, $data, server: [
                'HTTP_REFERER' => url('app/tickets'), ...($json ? ['HTTP_ACCEPT' => 'application/json'] : ['HTTP_X_INERTIA' => 'true', 'HTTP_X_INERTIA_VERSION' => Inertia::getVersion()]),
            ]));
            $changed = $state() !== $before;
        } finally {
            DB::rollBack();
        }
        $session = app('session.store');
        $errors = $session->get('errors');
        $errors = $errors instanceof ViewErrorBag ? $errors->getBag('default')->toArray() : null;
        $response->isServerError() && throw $response->exception ?? new RuntimeException("{$method} {$route} failed.");
        $to = (string) ($response->headers->get('Location') ?? $response->headers->get('X-Inertia-Location'));
        $headers = array_diff_key($response->headers->all(), ['date' => 1, 'set-cookie' => 1]);
        $cookies = array_map(fn ($cookie): string => $cookie->getName(), $response->headers->getCookies());
        $said = (string) json_encode([$response->getStatusCode(), $headers, $cookies, $errors, $session->get('success'), $session->get('error'), json_decode((string) $response->getContent()) ?? $response->getContent()], JSON_UNESCAPED_SLASHES);
        // What was asked for can be in it, and the id of a message is another one every time.
        $said = (string) preg_replace(['~(files(?:/|%2F))\d+~', '~(tickets(?:/|%2F))'.($id ?? '\d+').'\b~', '~\b[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\b|\b[0-9a-f]{40}\b~'], ['$1{file}', '$1{id}', ''], $said);

        return [
            'ok' => $response->getStatusCode() < 400 && $errors === null && ($to === '' || str_contains($to, '/app/')),
            'status' => $response->getStatusCode(), 'said' => $said, 'changed' => $changed,
            'props' => $json ? [] : (array) data_get(json_decode((string) $response->getContent(), true), 'props'),
        ];
    }
}
