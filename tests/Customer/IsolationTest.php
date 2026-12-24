<?php

declare(strict_types=1);

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use PHPUnit\Framework\AssertionFailedError;
use Sunrice\Saas\Workspaces\Workspace;
use Sunrice\Tickets\CustomerTickets;
use Sunrice\Tickets\Tests\Customer\Walk;
use Sunrice\Tickets\Ticket;

it('shows everybody their own tickets, and that there are no others', function (string $who) {
    (new Walk)->as($who);
})->with(array_keys(Walk::people()));

it('asks every route there is', function () {
    $routes = [];
    foreach (app('router')->getRoutes()->getRoutes() as $route) {
        if (str_starts_with((string) $route->getName(), 'sunrice.customer.tickets.')) {
            $routes[] = substr((string) $route->getName(), strlen('sunrice.customer.tickets.'));
        }
    }
    expect($routes)->toEqualCanonicalizing(Walk::routes());
});

it('notices when the rule leaks', function (CustomerTickets $leaking) {
    app()->instance(CustomerTickets::class, $leaking);
    $noticed = [];
    $walk = new Walk;
    foreach (array_keys(Walk::people()) as $who) {
        DB::beginTransaction();
        try {
            (clone $walk)->as($who);
        } catch (AssertionFailedError $e) {
            $noticed[] = $e->getMessage();
            break;
        } finally {
            DB::rollBack();
        }
    }
    expect($noticed)->toHaveCount(1)->and($noticed[0])->toMatch('/shows it|isn\'t what they see|is answered differently|changes something/');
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
