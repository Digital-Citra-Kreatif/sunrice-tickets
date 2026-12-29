<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Staff;

use Closure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphToMany;
use Illuminate\Database\Eloquent\Relations\Relation;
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

    /** A delivery can run after the permission or account changed in this very job. */
    public static function recipient(?int $id): ?Model
    {
        if ($id === null) {
            return null;
        }
        $person = app(AccountGuard::class)->notLocked(app(Panel::class)->getUserModel()::query())->whereKey($id)->first();

        return StaffPermission::Answer->isFor($person) ? $person : null;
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
        $people = app(AccountGuard::class)->notLocked(app(Panel::class)->getUserModel()::query());
        // Whoever could be one. Their permissions then say whether they are.
        $people = $people->with(['permissions', 'roles.permissions'])->whereKey([
            ...self::having($people->getRelation('permissions'), $given),
            ...self::having($people->getRelation('roles'), fn (Builder $role): Builder => $role->where('name', $super)->orWhereHas('permissions', $given)),
        ])->get();

        return $people->filter(StaffPermission::Answer->isFor(...))->mapWithKeys(fn (Model $person): array => [People::id($person) => People::name($person)])->sort(SORT_NATURAL | SORT_FLAG_CASE)->all();
    }

    /**
     * @param  Relation<*, *, *>  $given  the roles or the permissions of people
     * @param  Closure(Builder<Model>): Builder<Model>  $which
     * @return array<mixed> the ids of who has one of these
     */
    private static function having(Relation $given, Closure $which): array
    {
        if (! $given instanceof MorphToMany) {
            return [];
        }
        $ids = $which($given->getRelated()->newQuery())->pluck($given->getRelated()->getKeyName());

        return $given->newPivotStatement()->where($given->getMorphType(), $given->getMorphClass())
            ->whereIn($given->getRelatedPivotKeyName(), $ids)->pluck($given->getForeignPivotKeyName())->all();
    }
}
