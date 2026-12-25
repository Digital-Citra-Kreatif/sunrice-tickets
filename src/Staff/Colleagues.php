<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Staff;

use Closure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Tickets\People;

/**
 * Who can be given a ticket: who may answer now. A ticket of somebody who no
 * longer may is one of nobody.
 *
 * There is one for each request and each job, which looks them up once.
 *
 * @internal
 */
final class Colleagues
{
    /** @var array<int, string>|null */
    private ?array $names = null;

    /** @return array<int, string> their names by id, in the order of the names */
    public static function answering(): array
    {
        return app(self::class)->names ??= self::find();
    }

    /**
     * The ids are read first, from the few roles and permissions there are. An
     * "or" over the relations made the database walk through all people.
     *
     * @return array<int, string>
     */
    private static function find(): array
    {
        $super = config('sunrice-admin.super_admin_role', 'super-admin');
        $given = fn (Builder $permissions): Builder => $permissions->where('name', StaffPermission::Answer->value);
        $user = new (app(Panel::class)->getUserModel());
        // Whoever could be one. Their permissions then say whether they are.
        $ids = [
            ...self::having($user, 'permissions', $given),
            ...self::having($user, 'roles', fn (Builder $role): Builder => $role->where('name', $super)->orWhereHas('permissions', $given)),
        ];
        $people = app(AccountGuard::class)->notLocked($user->newQuery())->with(['permissions', 'roles.permissions'])->whereKey(array_unique($ids))->get();

        return $people->filter(StaffPermission::Answer->isFor(...))->mapWithKeys(fn (Model $person): array => [People::id($person) => People::name($person)])->sort(SORT_NATURAL | SORT_FLAG_CASE)->all();
    }

    /**
     * @param  'permissions'|'roles'  $relation  of the user model
     * @param  Closure(Builder<Model>): Builder<Model>  $which
     * @return list<mixed> the ids of who has one of these
     */
    private static function having(Model $user, string $relation, Closure $which): array
    {
        $given = $user->{$relation}();

        return $given->newPivotStatement()->where($given->getMorphType(), $given->getMorphClass())
            ->whereIn($given->getRelatedPivotKeyName(), $which($given->getRelated()->newQuery())->pluck($given->getRelated()->getKeyName()))
            ->pluck($given->getForeignPivotKeyName())->all();
    }
}
