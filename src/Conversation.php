<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Closure;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Query\Builder as Query;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use SensitiveParameter;
use Sunrice\Admin\Activity\ActivityLog;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Workspaces\Workspace;
use Sunrice\Tickets\Mail\Occasion;
use Sunrice\Tickets\Mail\TellAbout;
use Sunrice\Tickets\Staff\Colleagues;
use Sunrice\Tickets\Staff\StaffTickets;
use Throwable;

/**
 * The only class that writes tickets, messages and files. What a customer writes is
 * one transaction, that first locks the person and the workspace and only then
 * looks at who may do it. Removing somebody locks the same rows, so what they
 * write is there before it, or refused. Staff have their permissions from the
 * routes, and only lock the ticket.
 *
 * Files are read before the transaction, which is slow, and stored as its last
 * step. Mails go out after it.
 *
 * No text of a ticket is in the error log: not in a query, and not as what a
 * function was called with.
 *
 * @internal
 */
final class Conversation
{
    public const TICKETS_AN_HOUR = 5;

    public const MESSAGES_AN_HOUR = 30;

    public const FILES_AN_HOUR = 10;

    public const SUBJECT = 150;

    public const BODY = 10_000;

    /** Minutes in which another answer is part of the same news. */
    private const SAME_NEWS = 60;

    /** In the cache: since when the command misses somebody, by their id. */
    private const MISSING = 'sunrice-ticket-people:missing';

    public function __construct(private readonly CustomerTickets $tickets, private readonly StaffTickets $all, private readonly ActivityLog $log) {}

    /**
     * @param  array<mixed>  $input  what they sent: "workspace_id", null for their own account, "category", "subject", "body", "files" and registered "fields". Whatever else is in it is left alone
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
        $files = TicketFiles::sent($input['files'] ?? null);
        self::count($opener, 'tickets', self::TICKETS_AN_HOUR, __('You opened many tickets just now. Try again in an hour.'));
        $files = self::read($opener, $files);

        $choices = $input['fields'] ?? null;
        $ticket = $this->write($files, function (Closure $keep) use ($opener, $typed, $workspace, $about, $choices): Ticket {
            $locked = self::lock($opener, $workspace);
            if ($workspace !== null && $locked?->roleOf($opener) === null) {
                throw ValidationException::withMessages(['workspace_id' => $about]);
            }
            abort_unless(Saas::isCustomer($opener), 404);

            $ticket = (new Ticket)->turn(State::Open)->forceFill([
                'workspace_id' => $locked?->id, 'owner_id' => $locked?->owner_id, 'opener_id' => $opener->getKey(),
                'fields' => TicketFields::validate($opener, $locked, $choices),
                'subject' => $typed['subject'], 'category' => $typed['category'] ?? null, 'locale' => app()->getLocale(),
            ]);
            $ticket->save();
            $keep(self::add($ticket, $opener, $typed['body']));

            return $ticket;
        });
        self::tell(Occasion::Opened, $ticket);

        return $ticket;
    }

    /** It is staff's turn after it. Who waits already, waits since then. */
    public function reply(Model&Authenticatable $author, int $ticket, #[SensitiveParameter] mixed $body, mixed $files = null): Ticket
    {
        $body = self::typed('body', $body);
        $files = TicketFiles::sent($files);
        self::count($author, 'messages', self::MESSAGES_AN_HOUR, __('You sent many messages just now. Try again in an hour.'));
        $ticket = $this->tickets->find($author, $ticket); // Counted first: nobody tries many numbers for free.
        $files = self::read($author, $files);

        $turned = $this->change($author, $ticket, function (Ticket $ticket, Closure $keep) use ($author, $body): bool {
            $ticket->takesReplies() || throw ValidationException::withMessages(['body' => __('This ticket was closed a while ago. Open a new one.')]);
            $turned = $ticket->state !== State::Open;
            $turned && $ticket->turn(State::Open);
            $ticket->forceFill(['locale' => app()->getLocale()])->save();
            $keep(self::add($ticket, $author, $body));

            return $turned;
        }, $files);
        $turned && self::tell(Occasion::Replied, $ticket); // Ten messages in one turn are one mail.

        return $ticket;
    }

    /** One that is closed already stays as it is, with its days to reopen. */
    public function close(Model&Authenticatable $actor, Ticket $ticket): void
    {
        $this->change($actor, $ticket, fn (Ticket $ticket): bool => $ticket->state === State::Closed || $ticket->turn(State::Closed)->save());
    }

    /**
     * To the customer. It is their turn after it, also when it was closed. A
     * ticket of nobody is theirs who answers it.
     *
     * Three answers after each other are one mail. One that comes much later
     * has its own: "we look into it" is often followed by "it works now".
     *
     * @param  mixed  $seen  the id of the last message on the page they answer from. When there is a newer one nothing is sent
     */
    public function answer(Model&Authenticatable $staff, Ticket $ticket, #[SensitiveParameter] mixed $body, mixed $seen, mixed $files = null): void
    {
        $body = self::typed('body', $body);
        $files = TicketFiles::read(TicketFiles::sent($files));

        $this->manage('answered', $ticket, function (Ticket $ticket, Closure $keep) use ($staff, $body, $seen): array {
            self::stillThere($ticket);
            self::upToDate($ticket, $seen, __('There is something new in this ticket. Read it, and send your answer again.'));
            $this->tickets->readers($ticket) !== [] || throw ValidationException::withMessages(['body' => __('Nobody of the customer\'s side can read this ticket any more.')]);
            if ($ticket->assignee_id === null || ! isset(Colleagues::answering()[$ticket->assignee_id])) {
                $ticket->forceFill(['assignee_id' => $staff->getKey()]);
            }
            $isNews = $ticket->state !== State::Answered || $ticket->turned_at->lessThan(now()->subMinutes(self::SAME_NEWS));
            $ticket->turn(State::Answered)->save();
            $message = self::add($ticket, $staff, $body, Kind::Staff);
            $keep($message);
            $isNews && self::tell(Occasion::Answered, $ticket, $message->id);

            return [];
        }, $files);
    }

    /** Between staff. Nothing else of the ticket changes. */
    public function note(Model&Authenticatable $staff, Ticket $ticket, #[SensitiveParameter] mixed $note): void
    {
        $note = self::typed('note', $note);
        $this->manage('wrote a note on', $ticket, function (Ticket $ticket) use ($staff, $note): array {
            self::stillThere($ticket);
            self::add($ticket, $staff, $note, Kind::Note);

            return [];
        });
    }

    /** @param  mixed  $seen  as with an answer: nobody closes what they haven't read */
    public function finish(Ticket $ticket, mixed $seen): void
    {
        $changed = $this->manage('closed', $ticket, function (Ticket $ticket) use ($seen): ?array {
            self::upToDate($ticket, $seen, __('There is something new in this ticket. Read it before you close it.'));

            if ($ticket->state === State::Closed) {
                return null;
            }
            $ticket->turn(State::Closed)->save();

            return [];
        });
        $changed && self::tell(Occasion::Resolved, $ticket);
    }

    /**
     * What staff keep of a ticket for themselves. It moves no ticket.
     *
     * @param  array<mixed>  $input  one or more of "category", "priority" and "assignee_id"
     */
    public function arrange(Model&Authenticatable $staff, Ticket $ticket, array $input): void
    {
        /** @var array{category?: string|null, priority?: int|string, assignee_id?: int|string|null} $typed */
        $typed = Validator::validate($input, [
            'category' => ['sometimes', 'nullable', 'string', Rule::in([...app(TicketSettings::class)->categories(), $ticket->category])],
            'priority' => ['sometimes', 'required', 'integer', 'between:-1,1'],
            'assignee_id' => ['sometimes', 'nullable', 'integer', Rule::in(array_keys(Colleagues::answering()))],
        ], [...self::wrong(), 'between' => __('Choose one of the list.'), 'integer' => __('Choose one of the list.')]);
        $given = false;

        $this->manage('updated', $ticket, function (Ticket $ticket) use ($typed, $staff, &$given): ?array {
            $changed = array_keys($ticket->forceFill($typed)->getDirty());
            $given = in_array('assignee_id', $changed, true) && $ticket->assignee_id !== $staff->getKey();
            $ticket->save();

            return $changed === [] ? null : ['changed' => str_replace('_id', '', $changed)];
        });
        $given && self::tell(Occasion::Assigned, $ticket);
    }

    /**
     * Tells the customer that it closes soon. Whether it is time is asked with
     * the lock: there can be two commands at once, or an answer just now.
     *
     * @return bool whether it did
     */
    public function warn(int $ticket): bool
    {
        $due = DB::transaction(function () use ($ticket): ?Ticket {
            $due = app(Closing::class)->toWarn()->whereKey($ticket)->lockForUpdate()->first();
            $due?->forceFill(['warned_at' => now()])->save();

            return $due;
        }, 3);
        if ($due === null) {
            return false;
        }
        if (! self::tell(Occasion::Closing, $due)) {
            $due->forceFill(['warned_at' => null])->save(); // Nothing closes that nobody was told about.
            throw new RuntimeException("The mail that ticket {$ticket} closes can't be sent now. The next run tries it again.");
        }

        return true;
    }

    /** Closes one that nobody replied to. As with the mail, it is asked with the lock. */
    public function expire(int $ticket): bool
    {
        $closed = DB::transaction(function () use ($ticket): ?Ticket {
            $due = app(Closing::class)->toClose()->whereKey($ticket)->lockForUpdate()->first();
            $due?->turn(State::Closed)->save();

            return $due;
        }, 3);
        $closed && self::tell(Occasion::Resolved, $closed);

        return $closed !== null;
    }

    /**
     * What somebody has a right to: of the tickets they opened every text and
     * file goes, also those of staff, who write names too. Of others' only what
     * they wrote as a customer. The rows stay, and what was running closes.
     * Nothing is written in those tickets after it, so their folders go whole:
     * also a file without a row, of a process that died while it saved.
     */
    public function forget(int $person): void
    {
        DB::transaction(function () use ($person): void {
            // With locks: whoever deletes an account may have read something before, and then MySQL shows the messages as they were.
            $wrote = Message::query()->where('author_id', $person)->where('kind', Kind::Customer)->lockForUpdate()->pluck('ticket_id');
            $tickets = Ticket::query()->where('opener_id', $person)->orWhereIn('id', $wrote)->orderBy('id')->lockForUpdate()->get();
            foreach ($own = $tickets->where('opener_id', $person) as $ticket) {
                $ticket->state === State::Closed || $ticket->turn(State::Closed);
                // Account removal must also work before the fields migration.
                if (isset($ticket->getAttributes()['fields'])) {
                    $ticket->fields = null;
                }
                $ticket->forceFill(['subject' => null])->save();
            }
            Message::query()->whereIn('ticket_id', $own->modelKeys())->update(['body' => null]);
            Message::query()->where('author_id', $person)->where('kind', Kind::Customer)->update(['body' => null]);
            DB::afterCommit(function () use ($own): void {
                array_map(TicketFiles::removeAll(...), $own->modelKeys());
                rescue($this->dropFiles(...));
            });
        }, 3);
    }

    /**
     * Whose texts are still there and who aren't themselves: the removal
     * failed, or somebody was deleted with a query, which tells nobody. Who is
     * only put away still exists.
     *
     * Emptying can't be undone, and rows are also missing for a moment while a
     * backup is put back. So it is only who was missing in every run for a day,
     * and nobody while there are no people at all. A cache that forgot since
     * when starts the day again.
     *
     * @return list<int>
     */
    public function leftBehind(): array
    {
        $person = new (app(Panel::class)->getUserModel());
        if (! $person->newQueryWithoutScopes()->exists()) {
            return [];
        }
        $gone = fn (string $column) => fn (Query $people) => $people->from($person->getTable())->whereColumn($person->getQualifiedKeyName(), $column);
        // The different authors first, which the index has, and only of who is missing the messages: there are far more of those.
        $authors = Message::query()->where('kind', Kind::Customer)->distinct()->select('author_id');
        $absent = Message::query()->fromSub($authors, 'authors')->whereNotExists($gone('authors.author_id'))->pluck('author_id');
        $missing = [
            ...Ticket::query()->whereNotNull('subject')->whereNotExists($gone('support_tickets.opener_id'))->distinct()->get(['opener_id'])->map(fn (Ticket $ticket): int => $ticket->opener_id),
            ...Message::query()->whereIn('author_id', $absent)->where('kind', Kind::Customer)->whereNotNull('body')->distinct()->get(['author_id'])->map(fn (Message $message): int => $message->author_id),
        ];
        $known = Cache::get(self::MISSING);
        $since = [];
        foreach ($missing as $id) {
            $first = is_array($known) ? $known[$id] ?? null : null;
            $since[$id] = is_numeric($first) ? (int) $first : now()->getTimestamp();
        }
        Cache::put(self::MISSING, $since, now()->addDays(2)); // Who is back isn't in it any more.

        return array_keys(array_filter($since, fn (int $first): bool => $first <= now()->subDay()->getTimestamp()));
    }

    /** The files of messages that were removed. Not in the transaction: that can still be undone. What the disk keeps, the command tries again. */
    public function dropFiles(): void
    {
        Attachment::query()->whereHas('message', fn (Builder $message) => $message->whereNull('body'))->eachById(function (Attachment $file): void {
            TicketFiles::remove($file->path) && $file->delete();
        });
    }

    /**
     * @param  string  $did  for the activity log, which gets no text of the ticket
     * @param  Closure(Ticket, Closure(Message): void): (array<string, mixed>|null)  $change  gives what else the log says, or null when there was nothing to do
     * @param  list<array{string, string}>  $files
     */
    private function manage(string $did, Ticket $ticket, Closure $change, array $files = []): bool
    {
        $more = $this->write($files, fn (Closure $keep): ?array => $change($this->all->find($ticket->id, lock: true), $keep));
        if ($more !== null) {
            $this->log->record($did, 'ticket', $ticket->id, __('Ticket #:id', ['id' => $ticket->id]), $more);
        }

        return $more !== null;
    }

    private static function upToDate(Ticket $ticket, mixed $seen, string $refusal): void
    {
        $last = $ticket->messages()->max('id');
        is_numeric($seen) && is_numeric($last) && (int) $seen === (int) $last || throw ValidationException::withMessages(['seen' => $refusal]);
    }

    /**
     * @param  Ticket  $ticket  as it was found: only its id and its workspace, which never change, are taken from it
     * @param  Closure(Ticket, Closure(Message): void): bool  $change
     * @param  list<array{string, string}>  $files
     */
    private function change(Model&Authenticatable $actor, Ticket $ticket, Closure $change, array $files = []): bool
    {
        return $this->write($files, function (Closure $keep) use ($actor, $ticket, $change): bool {
            self::lock($actor, $ticket->workspace_id);
            $changed = $change($this->tickets->find($actor, $ticket->id, lock: true), $keep);
            // Who writes or closes it has seen our answer. With the lock, so it is never the mail of a later one that isn't sent.
            $last = $ticket->messages()->where('kind', Kind::Staff)->latest('id')->lockForUpdate()->first(['id']);
            if ($last !== null) {
                TellAbout::seen($ticket->id, $last->id);
            }

            return $changed;
        });
    }

    /**
     * One transaction, tried three times. It gets a way to keep the files with
     * a message. When it fails, there is none of them on the disk either.
     *
     * @template T
     *
     * @param  list<array{string, string}>  $files
     * @param  Closure(Closure(Message): void): T  $do
     * @return T
     */
    private function write(array $files, Closure $do): mixed
    {
        $stored = [];
        $undo = function () use (&$stored): void {
            array_map(TicketFiles::delete(...), $stored);
            $stored = [];
        };
        $keep = function (Message $message) use ($files, &$stored): void {
            foreach ($files as [$bytes, $kind]) {
                $stored[] = $path = TicketFiles::put($message->ticket_id, $bytes, $kind);
                $message->files()->forceCreate(['path' => $path, 'kind' => $kind, 'bytes' => strlen($bytes)]);
            }
        };
        try {
            return DB::transaction(function () use ($do, $keep, $undo): mixed {
                $undo(); // Those of the try before.

                return $do($keep);
            }, 3);
        } catch (Throwable $e) {
            $undo();
            // What the database says has the whole query in it, with the text of the message, and would go to the error log.
            throw $e instanceof QueryException ? new RuntimeException("The database refused it, with code {$e->getCode()}. The query isn't here, since it has what somebody wrote.") : $e;
        }
    }

    /**
     * After the transaction, and never a reason for it to fail: what was
     * written is there, and whoever reads an error sends it again.
     */
    private static function tell(Occasion $occasion, Ticket $ticket, ?int $answer = null): bool
    {
        $queued = true;
        DB::afterCommit(function () use ($occasion, $ticket, $answer, &$queued): void {
            $queued = self::queue($occasion, $ticket, $answer);
        });

        return $queued;
    }

    private static function queue(Occasion $occasion, Ticket $ticket, ?int $answer): bool
    {
        return rescue(function () use ($occasion, $ticket, $answer): bool {
            $mail = new TellAbout($occasion, $ticket->id, $answer);
            try {
                dispatch($mail);
            } catch (Throwable $e) {
                $mail->takeBack();
                throw $e;
            }

            return true;
        }, false);
    }

    /**
     * Counts them, and only then opens them. More than there is room for now
     * are not counted: nothing was done with them.
     *
     * @param  list<mixed>  $files
     * @return list<array{string, string}>
     */
    private static function read(Model $person, array $files): array
    {
        $key = self::key($person, 'files');
        if ($files !== [] && RateLimiter::increment($key, 3600, count($files)) > self::FILES_AN_HOUR) {
            RateLimiter::decrement($key, 3600, count($files));
            throw ValidationException::withMessages(['files' => __('You can send :count files an hour. Try again later, or send your message without them.', ['count' => self::FILES_AN_HOUR])]);
        }

        return TicketFiles::read($files);
    }

    /** Whose texts were removed stays empty. */
    private static function stillThere(Ticket $ticket): void
    {
        $ticket->isRemoved() && throw ValidationException::withMessages(['body' => __('What was in this ticket is removed, so nothing can be added.')]);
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

    private static function add(Ticket $ticket, Model $author, #[SensitiveParameter] string $body, Kind $kind = Kind::Customer): Message
    {
        return $ticket->messages()->forceCreate(['author_id' => $author->getKey(), 'kind' => $kind, 'body' => $body]);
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
        if (RateLimiter::hit(self::key($person, $what), 3600) > $most) {
            throw ValidationException::withMessages(['body' => $refusal]);
        }
    }

    private static function key(Model $person, string $what): string
    {
        return "sunrice-{$what}:".People::id($person);
    }

    /** As it was typed, without what can't be seen and turns it into something else. Null when it isn't a text, or one that nobody sees. */
    private static function text(mixed $typed): ?string
    {
        $text = is_string($typed) ? Str::trim(Unseen::clean(str_replace(["\r\n", "\r"], "\n", mb_scrub($typed, 'UTF-8')))) : '';

        return Unseen::isAll($text) ? null : $text;
    }

    private static function line(mixed $typed): ?string
    {
        $text = self::text($typed);

        return $text === null ? null : Str::squish($text);
    }
}
