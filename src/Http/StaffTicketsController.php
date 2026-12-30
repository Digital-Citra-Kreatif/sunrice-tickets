<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Http;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;
use Sunrice\Admin\Users\Impersonation;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Workspaces\Workspace;
use Sunrice\Tickets\Attachment;
use Sunrice\Tickets\Conversation;
use Sunrice\Tickets\CustomerTickets;
use Sunrice\Tickets\Message;
use Sunrice\Tickets\People;
use Sunrice\Tickets\Staff\Colleagues;
use Sunrice\Tickets\Staff\StaffPermission;
use Sunrice\Tickets\Staff\StaffTickets;
use Sunrice\Tickets\State;
use Sunrice\Tickets\Ticket;
use Sunrice\Tickets\TicketFields;
use Sunrice\Tickets\TicketFiles;
use Sunrice\Tickets\TicketSelect;
use Sunrice\Tickets\TicketSettings;
use Sunrice\Tickets\TicketsStaffPlugin;
use Sunrice\Tickets\Unseen;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Tickets, in the panel of staff. The routes ask for the permissions.
 *
 * @internal
 */
final class StaffTicketsController
{
    public function __construct(private readonly StaffTickets $tickets, private readonly Conversation $conversation, private readonly Impersonation $impersonation) {}

    public function index(Request $request): Response
    {
        $filters = self::filters($request);
        /** @var array{search?: string|null, state?: string|null} $query */
        $query = $request->validate(['search' => ['nullable', 'string', 'max:200'], 'state' => ['nullable', 'in:open,answered,closed,all']]);
        $search = trim($query['search'] ?? '');
        $state = $query['state'] ?? ($search === '' ? State::Open->value : 'all'); // Who searches wants to find it, wherever it is.
        $page = $this->tickets->list($filters, self::me($request), State::tryFrom($state), $search)->paginate(25)->withQueryString();
        $longest = $this->tickets->waiting()->orderBy('turned_at')->first(['turned_at']);

        return Inertia::render('Tickets/Staff/Index', [
            'url' => self::url('index'),
            'query' => ['search' => $search, 'state' => $state, 'who' => null, 'category' => null, 'priority' => null, ...$filters],
            'tickets' => [
                'rows' => self::rows($page->items(), Colleagues::answering()),
                'from' => $page->firstItem(), 'to' => $page->lastItem(), 'total' => $page->total(), 'page' => $page->currentPage(), 'pages' => $page->lastPage(), 'previous' => $page->previousPageUrl(), 'next' => $page->nextPageUrl(),
            ],
            'counts' => $this->tickets->counts($filters, self::me($request), $search),
            'waiting' => ['count' => $this->tickets->waiting()->count(), 'since' => $longest?->turned_at->toIso8601ZuluString()],
            'categories' => app(TicketSettings::class)->categories(),
        ]);
    }

    public function show(Request $request, CustomerTickets $customers, int $ticket): Response
    {
        $found = $this->tickets->find($ticket);
        $staff = $request->user();
        $filters = self::filters($request);
        $workspace = $found->workspace_id === null ? null : Workspace::query()->find($found->workspace_id);
        $owner = $found->workspace_id === null ? $found->opener_id : $workspace->owner_id ?? $found->owner_id;
        [$messages, $older] = Message::latest($found->messages(), $request->integer('messages'));
        $people = People::find([$found->opener_id, $owner, ...$messages->map(fn (Message $message): int => $message->author_id)->all()]);
        $colleagues = Colleagues::answering();

        return Inertia::render('Tickets/Staff/Show', [
            'url' => self::url('index'),
            'filters' => array_filter($filters, fn (mixed $filter): bool => $filter !== null),
            'ticket' => [...self::rows([$found], $colleagues)[0], 'assigneeId' => isset($colleagues[$found->assignee_id ?? 0]) ? $found->assignee_id : null],
            ...TicketFields::details($found, fn (TicketSelect $field, ?int $workspaceId, int $ownerId, string $key): ?string => $staff === null ? null : $field->forStaff($staff, $workspaceId, $ownerId, $key)),
            'messages' => $messages->map(fn (Message $message): array => [
                'id' => $message->id, 'side' => $message->kind->value, 'name' => People::name($people[$message->author_id] ?? null),
                'body' => $message->body,
                'files' => $message->files->map(fn (Attachment $file): array => ['id' => $file->id, 'kind' => $file->kind])->all(),
                'at' => $message->created_at->toIso8601ZuluString(),
            ])->all(),
            'older' => $older,
            'customer' => self::person($people[$found->opener_id] ?? null, $staff),
            'workspace' => $workspace === null ? null : ['name' => Unseen::clean($workspace->name), 'url' => self::link($staff, 'saas.workspaces', ['workspace' => $workspace->id])],
            'owner' => $owner === $found->opener_id ? null : self::person($people[$owner ?? 0] ?? null, $staff),
            'plan' => Saas::for($people[$owner ?? 0] ?? null)->planName(),
            // Who gets to read an answer. Nobody: then there is none.
            'readers' => array_map(People::name(...), $customers->readers($found)),
            'others' => self::rows($this->tickets->others($found)->all(), $colleagues),
            'next' => $this->tickets->next($found, $filters, self::me($request)),
            'colleagues' => array_map(fn (int $id): array => ['id' => $id, 'name' => $colleagues[$id], 'you' => $id === self::me($request)], array_keys($colleagues)),
            'categories' => array_values(array_unique(array_filter([...app(TicketSettings::class)->categories(), $found->category]))),
            'limits' => ['body' => Conversation::BODY, 'files' => TicketFiles::limits()],
            'removed' => $found->isRemoved(),
            'may' => ['answer' => StaffPermission::Answer->isFor($staff)],
            'impersonating' => $this->impersonation->active(),
        ]);
    }

    public function file(int $ticket, int $file): StreamedResponse
    {
        return TicketFiles::send($this->tickets->file($this->tickets->find($ticket), $file), $ticket);
    }

    /** Stays with the ticket, or goes on to the one that waits next. */
    public function answer(Request $request, int $ticket): RedirectResponse
    {
        $found = $this->tickets->find($ticket);
        $this->conversation->answer(self::staff($request), $found, $request->input('body'), $request->input('seen'), $request->file('files'));
        if (! $request->boolean('next')) {
            return $this->back($request, $found, __('Your answer is sent.'));
        }
        // By its place in the row before the answer.
        $next = $this->tickets->next($found, $filters = self::filters($request), self::me($request));

        return $next === null
            ? redirect()->to(self::url('index', $filters))->with('success', __('Your answer is sent. That was the last one.'))
            : redirect()->to(self::url('show', ['ticket' => $next, ...$filters]))->with('success', __('Your answer to #:id is sent. This is the next one.', ['id' => $ticket]));
    }

    public function note(Request $request, int $ticket): RedirectResponse
    {
        $found = $this->tickets->find($ticket);
        $this->conversation->note(self::staff($request), $found, $request->input('note'));

        return $this->back($request, $found, __('Your note is saved. Customers don\'t see it.'));
    }

    public function close(Request $request, int $ticket): RedirectResponse
    {
        $found = $this->tickets->find($ticket);
        $this->conversation->finish($found, $request->input('seen'));

        return $this->back($request, $found, __('The ticket is closed.'));
    }

    public function update(Request $request, int $ticket): RedirectResponse
    {
        $found = $this->tickets->find($ticket);
        $this->conversation->arrange(self::staff($request), $found, $request->only(['category', 'priority', 'assignee_id']));

        return $this->back($request, $found, __('Saved.'));
    }

    private function back(Request $request, Ticket $ticket, string $said): RedirectResponse
    {
        return redirect()->to(self::url('show', ['ticket' => $ticket->id, ...self::filters($request)]))->with('success', $said);
    }

    /**
     * Which list somebody works through. It goes along in the address of each ticket.
     *
     * @return array{who?: string|null, category?: string|null, priority?: string|null}
     */
    private static function filters(Request $request): array
    {
        /** @var array{who?: string|null, category?: string|null, priority?: string|null} */
        return validator(Arr::only($request->query(), ['who', 'category', 'priority']), ['who' => ['nullable', 'in:me,nobody'], 'category' => ['nullable', 'string', 'max:100'], 'priority' => ['nullable', 'in:-1,0,1']])->validate();
    }

    /**
     * @param  array<Ticket>  $tickets
     * @param  array<int, string>  $colleagues
     * @return list<array{id: int, subject: string|null, state: string, turned: string, category: string|null, priority: int, customer: string, workspace: string|null, assignee: string|null}>
     */
    private static function rows(array $tickets, array $colleagues): array
    {
        $people = People::find(array_map(fn (Ticket $ticket): int => $ticket->opener_id, $tickets));
        $workspaces = [];
        foreach (Workspace::query()->findMany(array_filter(array_map(fn (Ticket $ticket): ?int => $ticket->workspace_id, $tickets)), ['id', 'name']) as $workspace) {
            $workspaces[$workspace->id] = Unseen::clean($workspace->name);
        }

        return array_values(array_map(fn (Ticket $ticket): array => [
            'id' => $ticket->id, 'subject' => $ticket->subject, 'state' => $ticket->state->value, 'turned' => $ticket->turned_at->toIso8601ZuluString(),
            'category' => $ticket->category, 'priority' => $ticket->priority, 'customer' => People::name($people[$ticket->opener_id] ?? null),
            'workspace' => $ticket->workspace_id === null ? null : ($workspaces[$ticket->workspace_id] ?? self::gone()),
            'assignee' => $colleagues[$ticket->assignee_id ?? 0] ?? null,
        ], $tickets));
    }

    private static function gone(): string
    {
        return __('Deleted workspace');
    }

    /** @return array{name: string, email: string, since: string|null, url: string|null}|null */
    private static function person(?Model $person, ?Authenticatable $staff): ?array
    {
        $email = $person?->getAttribute('email');
        $since = $person?->getAttribute('created_at');

        return $person === null ? null : [
            'name' => People::name($person), 'email' => is_string($email) ? $email : '',
            'since' => $since instanceof \DateTimeInterface ? $since->format('Y-m-d\TH:i:sp') : null,
            'url' => self::link($staff, 'saas.customers', ['customer' => People::id($person)]),
        ];
    }

    /**
     * To a page of Sunrice SaaS, for who may open it.
     *
     * @param  array<string, int>  $of
     */
    private static function link(?Authenticatable $staff, string $page, array $of): ?string
    {
        return $staff instanceof Model && method_exists($staff, 'can') && $staff->can("{$page}.view") && Route::has("sunrice.admin.{$page}.show") ? route("sunrice.admin.{$page}.show", $of, absolute: false) : null;
    }

    private static function me(Request $request): int
    {
        return People::id(self::staff($request));
    }

    private static function staff(Request $request): Model&Authenticatable
    {
        $user = $request->user();

        return $user instanceof Model ? $user : abort(404);
    }

    /** @param  array<string, int|string|null>  $with */
    private static function url(string $page, array $with = []): string
    {
        return route(TicketsStaffPlugin::ROUTES.$page, $with, absolute: false);
    }
}
