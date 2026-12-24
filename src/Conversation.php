<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Closure;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Sunrice\Admin\Activity\ActivityLog;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Workspaces\Workspace;
use Sunrice\Tickets\Staff\Colleagues;
use Sunrice\Tickets\Staff\StaffTickets;

/**
 * The only class that writes tickets and messages. What a customer writes is
 * one transaction, that first locks the person and the workspace and only then
 * looks at who may do it. Removing somebody locks the same rows, so what they
 * write is there before it, or refused. Staff have their permissions from the
 * routes, and only lock the ticket.
 *
 * @internal
 */
final class Conversation
{
    public const TICKETS_AN_HOUR = 5;

    public const MESSAGES_AN_HOUR = 30;

    public const SUBJECT = 150;

    public const BODY = 10_000;

    /** Control characters except the end of a line and a tab, and those that turn the text around. */
    private const HIDDEN = '~(?![\n\t])\p{Cc}|[\x{202A}-\x{202E}\x{2066}-\x{2069}]~u';

    public function __construct(private readonly CustomerTickets $tickets, private readonly StaffTickets $all, private readonly ActivityLog $log) {}

    /**
     * @param  array<mixed>  $input  what they sent: "workspace_id", null for their own account, "category", "subject" and "body". Whatever else is in it is left alone
     */
    public function open(Model&Authenticatable $opener, array $input): Ticket
    {
        $categories = app(TicketSettings::class)->categories();
        $about = __('Choose one of your workspaces, or your account.');
        /** @var array{workspace_id: int|string|null, category?: string, subject: string, body: string} $typed */
        $typed = Validator::validate(
            [...$input, 'subject' => self::line($input['subject'] ?? null), 'body' => self::text($input['body'] ?? null)],
            [
                'workspace_id' => ['present', 'nullable', 'integer'],
                'category' => $categories === [] ? ['exclude'] : ['required', 'string', Rule::in($categories)],
                'subject' => ['required', 'string', 'max:'.self::SUBJECT],
                'body' => ['required', 'string', 'max:'.self::BODY],
            ],
            [...self::wrong(), 'workspace_id' => $about],
        );
        $workspace = $typed['workspace_id'] === null ? null : (int) $typed['workspace_id'];
        self::count($opener, 'tickets', self::TICKETS_AN_HOUR, __('You opened many tickets just now. Try again in an hour.'));

        return DB::transaction(function () use ($opener, $typed, $workspace, $about): Ticket {
            $locked = self::lock($opener, $workspace);
            if ($workspace !== null && $locked?->roleOf($opener) === null) {
                throw ValidationException::withMessages(['workspace_id' => $about]);
            }
            abort_unless(Saas::isCustomer($opener), 404);

            $ticket = (new Ticket)->turn(State::Open)->forceFill([
                'workspace_id' => $locked?->id, 'owner_id' => $locked?->owner_id, 'opener_id' => $opener->getKey(),
                'subject' => $typed['subject'], 'category' => $typed['category'] ?? null, 'locale' => app()->getLocale(),
            ]);
            $ticket->save();
            self::add($ticket, $opener, $typed['body']);

            return $ticket;
        }, 3);
    }

    /** It is staff's turn after it. Who waits already, waits since then. */
    public function reply(Model&Authenticatable $author, Ticket $ticket, mixed $body): void
    {
        $body = self::typed('body', $body);
        self::count($author, 'messages', self::MESSAGES_AN_HOUR, __('You sent many messages just now. Try again in an hour.'));

        $this->change($author, $ticket, function (Ticket $ticket) use ($author, $body): void {
            $ticket->takesReplies() || throw ValidationException::withMessages(['body' => __('This ticket was closed a while ago. Open a new one.')]);
            $ticket->state === State::Open || $ticket->turn(State::Open);
            $ticket->forceFill(['locale' => app()->getLocale()])->save();
            self::add($ticket, $author, $body);
        });
    }

    /** One that is closed already stays as it is, with its days to reopen. */
    public function close(Model&Authenticatable $actor, Ticket $ticket): void
    {
        $this->change($actor, $ticket, fn (Ticket $ticket) => $ticket->state === State::Closed || $ticket->turn(State::Closed)->save());
    }

    /**
     * To the customer. It is their turn after it, also when it was closed. A
     * ticket of nobody is theirs who answers it.
     *
     * @param  mixed  $seen  the id of the last message on the page they answer from. When there is a newer one nothing is sent
     */
    public function answer(Model&Authenticatable $staff, Ticket $ticket, mixed $body, mixed $seen): void
    {
        $body = self::typed('body', $body);

        $this->manage('answered', $ticket, function (Ticket $ticket) use ($staff, $body, $seen): array {
            self::upToDate($ticket, $seen, __('There is something new in this ticket. Read it, and send your answer again.'));
            $this->tickets->readers($ticket) !== [] || throw ValidationException::withMessages(['body' => __('Nobody of the customer\'s side can read this ticket any more.')]);
            if ($ticket->assignee_id === null || ! isset(Colleagues::answering()[$ticket->assignee_id])) {
                $ticket->forceFill(['assignee_id' => $staff->getKey()]);
            }
            $ticket->turn(State::Answered)->save();
            self::add($ticket, $staff, $body, Kind::Staff);

            return [];
        });
    }

    /** Between staff. Nothing else of the ticket changes. */
    public function note(Model&Authenticatable $staff, Ticket $ticket, mixed $note): void
    {
        $note = self::typed('note', $note);
        $this->manage('wrote a note on', $ticket, function (Ticket $ticket) use ($staff, $note): array {
            self::add($ticket, $staff, $note, Kind::Note);

            return [];
        });
    }

    /** @param  mixed  $seen  as with an answer: nobody closes what they haven't read */
    public function finish(Ticket $ticket, mixed $seen): void
    {
        $this->manage('closed', $ticket, function (Ticket $ticket) use ($seen): ?array {
            self::upToDate($ticket, $seen, __('There is something new in this ticket. Read it before you close it.'));

            if ($ticket->state === State::Closed) {
                return null;
            }
            $ticket->turn(State::Closed)->save();

            return [];
        });
    }

    /**
     * What staff keep of a ticket for themselves. It moves no ticket.
     *
     * @param  array<mixed>  $input  one or more of "category", "priority" and "assignee_id"
     */
    public function arrange(Ticket $ticket, array $input): void
    {
        /** @var array{category?: string|null, priority?: int|string, assignee_id?: int|string|null} $typed */
        $typed = Validator::validate($input, [
            'category' => ['sometimes', 'nullable', 'string', Rule::in([...app(TicketSettings::class)->categories(), $ticket->category])],
            'priority' => ['sometimes', 'required', 'integer', 'between:-1,1'],
            'assignee_id' => ['sometimes', 'nullable', 'integer', Rule::in(array_keys(Colleagues::answering()))],
        ], [...self::wrong(), 'between' => __('Choose one of the list.'), 'integer' => __('Choose one of the list.')]);

        $this->manage('updated', $ticket, function (Ticket $ticket) use ($typed): ?array {
            $changed = array_keys($ticket->forceFill($typed)->getDirty());
            $ticket->save();

            return $changed === [] ? null : ['changed' => str_replace('_id', '', $changed)];
        });
    }

    /**
     * @param  string  $did  for the activity log, which gets no text of the ticket
     * @param  Closure(Ticket): (array<string, mixed>|null)  $change  gives what else the log says, or null when there was nothing to do
     */
    private function manage(string $did, Ticket $ticket, Closure $change): void
    {
        $more = DB::transaction(fn (): ?array => $change($this->all->find($ticket->id, lock: true)), 3);
        if ($more !== null) {
            $this->log->record($did, 'ticket', $ticket->id, __('Ticket #:id', ['id' => $ticket->id]), $more);
        }
    }

    private static function upToDate(Ticket $ticket, mixed $seen, string $refusal): void
    {
        $last = $ticket->messages()->max('id');
        is_numeric($seen) && is_numeric($last) && (int) $seen === (int) $last || throw ValidationException::withMessages(['seen' => $refusal]);
    }

    /**
     * @param  Ticket  $ticket  as it was found: only its id and its workspace, which never change, are taken from it
     * @param  Closure(Ticket): mixed  $change
     */
    private function change(Model&Authenticatable $actor, Ticket $ticket, Closure $change): void
    {
        DB::transaction(function () use ($actor, $ticket, $change): void {
            self::lock($actor, $ticket->workspace_id);
            $change($this->tickets->find($actor, $ticket->id, lock: true));
        }, 3);
    }

    /**
     * In the order of Sunrice SaaS: the person, then the workspace. Nothing may
     * be read before it in the transaction: MySQL would go on showing what was
     * there then, also somebody who is removed since.
     */
    private static function lock(Model $person, ?int $workspace): ?Workspace
    {
        $person->newQuery()->whereKey($person->getKey())->lockForUpdate()->first();

        return $workspace === null ? null : Workspace::query()->whereKey($workspace)->lockForUpdate()->first();
    }

    private static function add(Ticket $ticket, Model $author, string $body, Kind $kind = Kind::Customer): void
    {
        $ticket->messages()->forceCreate(['author_id' => $author->getKey(), 'kind' => $kind, 'body' => $body]);
    }

    /** One message, from a field of this name. */
    private static function typed(string $field, mixed $typed): string
    {
        $text = self::text($typed);
        Validator::validate([$field => $text], [$field => ['required', 'string', 'max:'.self::BODY]], self::wrong());

        return (string) $text;
    }

    /**
     * Whole sentences of our own: an app needn't have those of Laravel in every language.
     *
     * @return array<string, string>
     */
    private static function wrong(): array
    {
        return ['required' => __('This is needed.'), 'max' => __('This can have :max characters at most.'), 'in' => __('Choose one of the list.'), 'string' => __('This is needed.')];
    }

    /** Counts what is refused later too. */
    private static function count(Model $person, string $what, int $most, string $refusal): void
    {
        $key = $person->getKey();
        if (RateLimiter::hit("sunrice-{$what}:".(is_scalar($key) ? $key : ''), 3600) > $most) {
            throw ValidationException::withMessages(['body' => $refusal]);
        }
    }

    /** As it was typed, without what can't be seen and turns it into something else. Null when it isn't a text. */
    private static function text(mixed $typed): ?string
    {
        return is_string($typed) ? Str::trim((string) preg_replace(self::HIDDEN, '', str_replace(["\r\n", "\r"], "\n", mb_scrub($typed, 'UTF-8')))) : null;
    }

    private static function line(mixed $typed): ?string
    {
        $text = self::text($typed);

        return $text === null ? null : Str::squish($text);
    }
}
