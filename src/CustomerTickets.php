<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Workspaces\Workspace;

/**
 * The rule: which tickets somebody sees as a customer. Every page, file, write
 * and mail asks it again, and nothing else in the package looks for tickets on
 * their behalf. What it doesn't find isn't there, whatever the reason.
 *
 * Not final: the isolation test puts leaking ones in its place, and has to
 * notice.
 *
 * @internal
 */
class CustomerTickets
{
    /**
     * Those they opened, about their own account or in a workspace they belong
     * to now, and those of a workspace that is theirs now and was theirs when
     * the ticket was opened.
     *
     * The ids of their workspaces are read first. As subqueries in the "or"
     * they made the database walk through all tickets.
     *
     * @return Builder<Ticket>
     */
    public function of(?Authenticatable $user): Builder
    {
        if (! $user instanceof Model || ! Saas::isCustomer($user)) {
            return Ticket::query()->whereRaw('1 = 0');
        }
        $id = $user->getKey();
        $workspaces = Workspace::query()->accessibleTo($user)->get(['id', 'owner_id']);

        return Ticket::query()->where(fn (Builder $query) => $query
            ->where(fn (Builder $opened) => $opened->where('opener_id', $id)->where(fn (Builder $about) => $about->whereNull('workspace_id')->orWhereIn('workspace_id', $workspaces->modelKeys())))
            ->orWhere(fn (Builder $owned) => $owned->where('owner_id', $id)->whereIn('workspace_id', $workspaces->where('owner_id', $id)->modelKeys())));
    }

    /** The same answer for what is missing, of others and switched off: 404, and nothing else. With $lock, for a write. */
    public function find(?Authenticatable $user, int $ticket, bool $lock = false): Ticket
    {
        return $this->of($user)->whereKey($ticket)->when($lock, fn (Builder $query) => $query->lockForUpdate())->first() ?? abort(404);
    }

    /**
     * Who of the customer's side can read it now. Only who opened it and who
     * owned its workspace then ever could.
     *
     * @return list<Model&Authenticatable>
     */
    public function readers(Ticket $ticket): array
    {
        return array_values(array_filter(
            People::find([$ticket->opener_id, $ticket->owner_id]),
            fn (Model $person): bool => $person instanceof Authenticatable && $this->of($person)->whereKey($ticket->id)->exists(),
        ));
    }

    /**
     * What they read in a ticket they see, as Message::latest() gives it. The ids are for
     * the files, and never go out: a gap between two would show that there is
     * a note.
     *
     * @return array{Collection<int, Message>, int|null}
     */
    public function messages(Ticket $ticket, int $most = 0): array
    {
        return Message::latest($ticket->messages()->whereIn('kind', Kind::forCustomers()), $most, ['id', 'author_id', 'kind', 'body', 'created_at']);
    }

    /** A file in a ticket they see, with a message they read. */
    public function file(Ticket $ticket, int $file): Attachment
    {
        return Attachment::query()->whereKey($file)
            ->whereHas('message', fn (Builder $message) => $message->where('ticket_id', $ticket->id)->whereIn('kind', Kind::forCustomers())->whereNotNull('body'))
            ->first() ?? abort(404);
    }
}
