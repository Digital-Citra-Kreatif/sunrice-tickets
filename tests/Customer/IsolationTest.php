<?php

declare(strict_types=1);

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use PHPUnit\Framework\AssertionFailedError;
use Sunrice\Saas\Workspaces\Workspace;
use Sunrice\Tickets\Attachment;
use Sunrice\Tickets\CustomerTickets;
use Sunrice\Tickets\Message;
use Sunrice\Tickets\Tests\Customer\Walk;
use Sunrice\Tickets\Ticket;
use Workbench\App\Models\User;

it('shows everybody their own tickets, and that there are no others', function (string $who) {
    (new Walk)->as($who);
})->with(array_keys(Walk::people()));

it('tells nobody what staff do for themselves', function (string $who) {
    (new Walk)->meanwhile($who);
})->with(['the opener, who is a member', 'the owner, who was that when they were opened', 'the owner before, who is a workspace admin now', 'a workspace admin', 'staff with every permission']);

it('asks every route there is', function () {
    $routes = [];
    foreach (app('router')->getRoutes()->getRoutes() as $route) {
        if (str_starts_with((string) $route->getName(), 'sunrice.customer.tickets.')) {
            $routes[] = substr((string) $route->getName(), strlen('sunrice.customer.tickets.'));
        }
    }
    expect($routes)->toEqualCanonicalizing(Walk::routes());
});

/** What goes wrong first when everybody walks through it, or null. */
function noticed(string $walks): ?string
{
    $walk = new Walk;
    foreach (array_keys(Walk::people()) as $who) {
        DB::beginTransaction();
        try {
            (clone $walk)->{$walks}($who);
        } catch (AssertionFailedError $e) {
            return $e->getMessage();
        } finally {
            DB::rollBack();
        }
    }

    return null;
}

it('notices when the rule leaks', function (CustomerTickets $leaking) {
    app()->instance(CustomerTickets::class, $leaking);
    expect(noticed('as'))->toMatch('/shows it|isn\'t what they see|is answered differently|changes something/');
})->with([
    'there is no rule' => [fn () => new class extends CustomerTickets
    {
        public function of(?Authenticatable $user): Builder
        {
            return Ticket::query();
        }
    }],
    'an opener is one for good' => [fn () => new class extends CustomerTickets
    {
        public function of(?Authenticatable $user): Builder
        {
            return Ticket::query()->where(fn (Builder $query) => $query->where('opener_id', $user?->id)->orWhereIn('id', parent::of($user)->select('id')));
        }
    }],
    'an owner sees what was before them' => [fn () => new class extends CustomerTickets
    {
        public function of(?Authenticatable $user): Builder
        {
            return Ticket::query()->where(fn (Builder $query) => $query->whereIn('workspace_id', Workspace::query()->where('owner_id', $user?->id)->select('id'))->orWhereIn('id', parent::of($user)->select('id')));
        }
    }],
    'an owner before still sees theirs' => [fn () => new class extends CustomerTickets
    {
        public function of(?Authenticatable $user): Builder
        {
            return Ticket::query()->where(fn (Builder $query) => $query->where('owner_id', $user?->id)->orWhereIn('id', parent::of($user)->select('id')));
        }
    }],
    'every member sees all' => [fn () => new class extends CustomerTickets
    {
        public function of(?Authenticatable $user): Builder
        {
            return Ticket::query()->where(fn (Builder $query) => $query->whereIn('workspace_id', Workspace::query()->accessibleTo($user)->pluck('id'))->orWhereIn('id', parent::of($user)->select('id')));
        }
    }],
]);

it('notices when something of staff gets out', function (Closure $fault, string $walks, string $says) {
    $fault();
    expect(noticed($walks))->toContain($says);
})->with([
    'the notes' => [fn () => app()->instance(CustomerTickets::class, new class extends CustomerTickets
    {
        public function messages(Ticket $ticket, int $most = 0): array
        {
            return Message::latest($ticket->messages(), $most);
        }
    }), 'as', 'shows it'],
    'a file by its number alone' => [fn () => app()->instance(CustomerTickets::class, new class extends CustomerTickets
    {
        public function file(Ticket $ticket, int $file): Attachment
        {
            return Attachment::query()->find($file) ?? abort(404);
        }
    }), 'as', 'is answered differently'],
    'a file with a note' => [fn () => app()->instance(CustomerTickets::class, new class extends CustomerTickets
    {
        public function file(Ticket $ticket, int $file): Attachment
        {
            return Attachment::query()->whereKey($file)->whereRelation('message', 'ticket_id', $ticket->id)->first() ?? abort(404);
        }
    }), 'as', 'is answered differently'],
    'a file that says it is of somebody else' => [fn () => app()->instance(CustomerTickets::class, new class extends CustomerTickets
    {
        public function file(Ticket $ticket, int $file): Attachment
        {
            abort_if(Attachment::query()->whereKey($file)->exists() && ! Attachment::query()->whereKey($file)->whereRelation('message', 'ticket_id', $ticket->id)->exists(), 403);

            return parent::file($ticket, $file);
        }
    }), 'as', 'is answered differently'],
    'a list that goes by the last change' => [fn () => app()->instance(CustomerTickets::class, new class extends CustomerTickets
    {
        public function of(?Authenticatable $user): Builder
        {
            return parent::of($user)->orderByDesc('updated_at');
        }
    }), 'meanwhile', 'changes with what staff do'],
    'a ticket as it is in the database' => [fn () => Inertia::share('more', fn () => Ticket::query()->first()?->toArray()), 'as', 'shows a column'],
    'raw selections' => [fn () => Inertia::share('fields', ['service' => '123']), 'as', 'shows a column'],
    'a priority by another name' => [fn () => Inertia::share('more', fn () => Ticket::query()->sum('priority')), 'meanwhile', 'changes with what staff do'],
    'who does it' => [fn () => Inertia::share('more', fn () => User::query()->find(Ticket::query()->max('assignee_id'))?->name), 'as', 'shows it'],
    'who does it, by number' => [fn () => Inertia::share('more', fn () => Ticket::query()->max('assignee_id')), 'meanwhile', 'changes with what staff do'],
    'how many messages there are' => [fn () => Inertia::share('more', fn () => Message::query()->count()), 'meanwhile', 'changes with what staff do'],
]);
