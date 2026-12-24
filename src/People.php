<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Illuminate\Database\Eloquent\Model;
use Sunrice\Admin\Panel;

/**
 * How the pages call people.
 *
 * @internal
 */
final class People
{
    /** Their address isn't for everybody, so it doesn't stand in for a name. */
    public static function name(?Model $person): string
    {
        $name = $person?->getAttribute('name');
        $name = is_string($name) ? Unseen::clean($name) : '';

        return Unseen::isAll($name) ? __('Someone without a name') : $name;
    }

    public static function id(Model $person): int
    {
        return is_numeric($key = $person->getKey()) ? (int) $key : 0;
    }

    /**
     * @param  array<int|null>  $ids
     * @return array<int, Model> by id, without who is gone
     */
    public static function find(array $ids): array
    {
        $found = [];
        foreach (app(Panel::class)->getUserModel()::query()->findMany(array_values(array_unique(array_filter($ids)))) as $person) {
            $found[self::id($person)] = $person;
        }

        return $found;
    }
}
