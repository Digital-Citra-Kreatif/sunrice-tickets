<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Http;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Users\Impersonation;
use Sunrice\Saas\Workspaces\Workspace;
use Sunrice\Tickets\Attachment;
use Sunrice\Tickets\Conversation;
use Sunrice\Tickets\CustomerTickets;
use Sunrice\Tickets\Kind;
use Sunrice\Tickets\Message;
use Sunrice\Tickets\People;
use Sunrice\Tickets\Ticket;
use Sunrice\Tickets\TicketFields;
use Sunrice\Tickets\TicketFiles;
use Sunrice\Tickets\TicketsCustomerPlugin;
use Sunrice\Tickets\TicketSelect;
use Sunrice\Tickets\TicketSettings;
use Sunrice\Tickets\Unseen;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Help, in the customer panel. CustomerTickets says which tickets there are for
 * who is signed in. What a page is sent is written out here by hand, so
 * whatever staff add to a ticket stays with them.
 *
 * @internal
 */
final class CustomerTicketsController
{
    public function __construct(private readonly CustomerTickets $tickets, private readonly Conversation $conversation, private readonly Impersonation $impersonation) {}

    public function index(Request $request): Response
    {
        $page = $this->tickets->of($request->user())->orderByDesc('turned_at')->orderByDesc('id')->paginate(25, ['id', 'subject', 'state', 'turned_at']);

        return Inertia::render('Tickets/Help/Index', [
            'url' => self::url('index'),
            'tickets' => [
                'rows' => array_map(self::row(...), $page->items()),
                'from' => $page->firstItem(), 'to' => $page->lastItem(), 'total' => $page->total(), 'page' => $page->currentPage(), 'pages' => $page->lastPage(), 'previous' => $page->previousPageUrl(), 'next' => $page->nextPageUrl(),
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        $user = self::person($request);
        $workspaces = Workspace::query()->accessibleTo($user)->with('owner')->orderBy('name')->orderBy('id')->get();
        $settings = app(TicketSettings::class);

        return Inertia::render('Tickets/Help/New', [
            'url' => self::url('index'),
            // With who will read it besides them: the owner, unless that is who writes.
            'workspaces' => $workspaces
                ->map(fn (Workspace $workspace): array => ['id' => $workspace->id, 'name' => Unseen::clean($workspace->name), 'reader' => $workspace->owner?->is($user) ? null : People::name($workspace->owner)])->all(),
            ...TicketFields::form($user, $workspaces),
            'categories' => $settings->categories(),
            'intro' => $settings->intro,
            'limits' => ['subject' => Conversation::SUBJECT, 'body' => Conversation::BODY, 'files' => TicketFiles::limits()],
            'impersonating' => $this->impersonation->active(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $ticket = $this->conversation->open(self::person($request), $request->all());

        return redirect()->to(self::url('show', $ticket))->with('success', __('Your ticket is sent. You read our answer here.'));
    }

    public function show(Request $request, int $ticket): Response
    {
        $user = self::person($request);
        $found = $this->tickets->find($user, $ticket);
        [$messages, $older] = $this->tickets->messages($found, $request->integer('messages'));

        return Inertia::render('Tickets/Help/Show', [
            'url' => self::url('index'),
            'ticket' => [...self::row($found), 'takesReplies' => $found->takesReplies()],
            ...TicketFields::details($found, fn (TicketSelect $field, ?int $workspaceId, int $ownerId, string $key): ?string => $field->options($user, $workspaceId, $ownerId)[$key] ?? null),
            'messages' => self::said($messages, $request->user()),
            'older' => $older,
            'limits' => ['body' => Conversation::BODY, 'files' => TicketFiles::limits()],
            'impersonating' => $this->impersonation->active(),
        ]);
    }

    public function file(Request $request, int $ticket, int $file): StreamedResponse
    {
        $found = $this->tickets->find($request->user(), $ticket);

        return TicketFiles::send($this->tickets->file($found, $file), $ticket);
    }

    public function reply(Request $request, int $ticket): RedirectResponse
    {
        $found = $this->conversation->reply(self::person($request), $ticket, $request->input('body'), $request->file('files'));

        return redirect()->to(self::url('show', $found))->with('success', __('Your reply is sent.'));
    }

    public function close(Request $request, int $ticket): RedirectResponse
    {
        $found = $this->tickets->find($request->user(), $ticket);
        $this->conversation->close(self::person($request), $found);

        return redirect()->to(self::url('show', $found))->with('success', __('The ticket is closed.'));
    }

    /** @return array{id: int, subject: string|null, state: string, turned: string} */
    private static function row(Ticket $ticket): array
    {
        return ['id' => $ticket->id, 'subject' => $ticket->subject, 'state' => $ticket->state->value, 'turned' => $ticket->turned_at->toIso8601ZuluString()];
    }

    /**
     * Staff speak as the brand of the panel, and no customer reads their names.
     *
     * @param  Collection<int, Message>  $messages
     * @return list<array{side: string, name: string, body: string|null, files: array<int, array{id: int, kind: string}>, at: string}>
     */
    private static function said(Collection $messages, ?Authenticatable $reader): array
    {
        $panel = app(Panel::class);
        $people = People::find($messages->where('kind', Kind::Customer)->map(fn (Message $message): int => $message->author_id)->all());

        return array_values($messages->map(fn (Message $message): array => [
            'side' => $message->kind->value,
            'name' => match (true) {
                $message->kind !== Kind::Customer => $panel->brandName(),
                $message->author_id === $reader?->getAuthIdentifier() => __('You'),
                default => People::name($people[$message->author_id] ?? null),
            },
            'body' => $message->body,
            'files' => $message->files->map(fn (Attachment $file): array => ['id' => $file->id, 'kind' => $file->kind])->all(),
            'at' => $message->created_at->toIso8601ZuluString(),
        ])->all());
    }

    private static function person(Request $request): Model&Authenticatable
    {
        $user = $request->user();

        return $user instanceof Model ? $user : abort(404);
    }

    private static function url(string $page, ?Ticket $ticket = null): string
    {
        return route(TicketsCustomerPlugin::ROUTES.$page, $ticket === null ? [] : ['ticket' => $ticket->id], absolute: false);
    }
}
