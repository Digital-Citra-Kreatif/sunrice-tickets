<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Staff;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Tickets\People;

/**
 * Who can be given a ticket: who may answer now. A ticket of somebody who no
 * longer may is one of nobody.
 *
 * @internal
 */
final class Colleagues
{
    /** @return array<int, string> their names by id, in the order of the names */
    public static function answering(): array
    {
        $super = config('sunrice-admin.super_admin_role', 'super-admin');
        $given = fn (Builder $permissions): Builder => $permissions->where('name', StaffPermission::Answer->value);
        // Whoever could be one. Their permissions then say whether they are.
        $people = app(AccountGuard::class)->notLocked(app(Panel::class)->getUserModel()::query())->with(['permissions', 'roles.permissions'])
            ->where(fn (Builder $any) => $any->whereHas('permissions', $given)->orWhereHas('roles', fn (Builder $role) => $role->where('name', $super)->orWhereHas('permissions', $given)))
            ->get();

        return self::may($people)->mapWithKeys(fn (Model $person): array => [People::id($person) => People::name($person)])->sort(SORT_NATURAL | SORT_FLAG_CASE)->all();
    }

    /**
     * @param  Collection<int, covariant Model>  $people
     * @return Collection<int, covariant Model>
     */
    private static function may(Collection $people): Collection
    {
        return $people->filter(fn (Model $person): bool => StaffPermission::Answer->isFor($person) && method_exists($person, 'can') && $person->can(Panel::ACCESS));
    }
}
