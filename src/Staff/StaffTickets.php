<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Staff;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Sunrice\Admin\Panel;
use Sunrice\Tickets\Attachment;
use Sunrice\Tickets\State;
use Sunrice\Tickets\Ticket;

/**
 * All tickets, for who may see them: the routes ask for that. Nothing of
 * customers uses it.
 *
 * @internal
 *
 * @phpstan-type Filters array{who?: string|null, category?: string|null, priority?: int|string|null}
 */
final class StaffTickets
{
    /** With $lock, for a write. */
    public function find(int $ticket, bool $lock = false): Ticket
    {
        return Ticket::query()->whereKey($ticket)->when($lock, fn (Builder $query) => $query->lockForUpdate())->first() ?? abort(404);
    }

    public function file(Ticket $ticket, int $file): Attachment
    {
        return Attachment::query()->whereKey($file)->whereHas('message', fn (Builder $message) => $message->where('ticket_id', $ticket->id)->whereNotNull('body'))->first() ?? abort(404);
    }

    /**
     * Who waits longest is first. What waits for nobody here has the latest first.
     *
     * @param  Filters  $filters
     * @param  State|null  $state  null: all, those to answer first
     * @return Builder<Ticket>
     */
    public function list(array $filters, int $me, ?State $state, string $search = ''): Builder
    {
        $list = $this->only($filters, $me)->when($search !== '', fn (Builder $query) => $this->search($query, $search));

        return match ($state) {
            State::Open => $list->where('state', $state)->orderBy('turned_at')->orderBy('id'),
            null => $list->orderByRaw('case when state = ? then 0 else 1 end', [State::Open->value])
                ->orderByRaw('case when state = ? then turned_at end', [State::Open->value])->orderByDesc('turned_at')->orderByDesc('id'),
            default => $list->where('state', $state)->orderByDesc('turned_at')->orderByDesc('id'),
        };
    }

    /**
     * How many the list has in each state, in one query.
     *
     * @param  Filters  $filters
     * @return array{open: int, answered: int, closed: int, all: int}
     */
    public function counts(array $filters, int $me, string $search = ''): array
    {
        $found = $this->list($filters, $me, null, $search)->reorder()->toBase()->selectRaw('state, count(*) as total')->groupBy('state')->pluck('total', 'state');
        $of = fn (State $state): int => is_numeric($total = $found->get($state->value)) ? (int) $total : 0;
        $counts = ['open' => $of(State::Open), 'answered' => $of(State::Answered), 'closed' => $of(State::Closed)];

        return [...$counts, 'all' => array_sum($counts)];
    }

    /** @return Builder<Ticket> */
    public function waiting(): Builder
    {
        return Ticket::query()->where('state', State::Open);
    }

    /** How many aren't closed. */
    public function running(): int
    {
        return Ticket::query()->where('state', '!=', State::Closed)->count();
    }

    /**
     * The one to answer after this one, by the same filters, and from the top
     * again at the end. One that a colleague has is only next when the
     * filters ask for it.
     *
     * @param  Filters  $filters
     */
    public function next(Ticket $ticket, array $filters, int $me): ?int
    {
        $queue = $this->list($filters, $me, State::Open)->whereKeyNot($ticket->id)
            ->when(($filters['who'] ?? null) === null, fn (Builder $query) => $query->where(fn (Builder $free) => $this->nobodys($free)->orWhere('assignee_id', $me)));
        $after = $ticket->state !== State::Open ? null : $queue->clone()->where(fn (Builder $later) => $later->where('turned_at', '>', $ticket->turned_at)
            ->orWhere(fn (Builder $same) => $same->where('turned_at', $ticket->turned_at)->where('id', '>', $ticket->id)))->first(['id']);

        return ($after ?? $queue->first(['id']))?->id;
    }

    /** @return Collection<int, Ticket> the latest others of who opened this one */
    public function others(Ticket $ticket): Collection
    {
        return Ticket::query()->where('opener_id', $ticket->opener_id)->whereKeyNot($ticket->id)->orderByDesc('turned_at')->orderByDesc('id')->limit(5)->get();
    }

    /**
     * @param  Filters  $filters
     * @return Builder<Ticket>
     */
    private function only(array $filters, int $me): Builder
    {
        $who = $filters['who'] ?? null;

        return Ticket::query()
            ->when($who === 'me', fn (Builder $query) => $query->where('assignee_id', $me))
            ->when($who === 'nobody', fn (Builder $query) => $query->where(fn (Builder $any) => $this->nobodys($any)))
            ->when(isset($filters['category']), fn (Builder $query) => $query->where('category', $filters['category'] ?? null))
            ->when(isset($filters['priority']), fn (Builder $query) => $query->where('priority', $filters['priority'] ?? null));
    }

    /**
     * @param  Builder<Ticket>  $query
     * @return Builder<Ticket>
     */
    private function nobodys(Builder $query): Builder
    {
        return $query->whereNull('assignee_id')->orWhereNotIn('assignee_id', array_keys(Colleagues::answering()));
    }

    /**
     * By number, subject, and the name and address of who opened it. Not in
     * messages: that would be slow.
     *
     * @param  Builder<Ticket>  $query
     */
    private function search(Builder $query, string $text): void
    {
        $like = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $text).'%';
        $people = app(Panel::class)->getUserModel()::query()->where(fn (Builder $any) => $any->whereRaw("name like ? escape '!'", [$like])->orWhereRaw("email like ? escape '!'", [$like]));
        $number = preg_match('/^#?(\d{1,18})$/D', $text, $match) === 1 ? (int) $match[1] : null;

        $query->where(fn (Builder $any) => $any->whereRaw("subject like ? escape '!'", [$like])
            ->orWhereIn('opener_id', $people->select($people->getModel()->getKeyName()))
            ->when($number !== null, fn (Builder $found) => $found->orWhere('id', $number)));
    }
}
