<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Staff;

use Illuminate\Contracts\Auth\Access\Authorizable;
use Sunrice\Admin\Permissions\Permission;

/**
 * What staff may do with tickets. None is given to a role by itself. The
 * settings have a third one, that Sunrice Admin makes.
 *
 * @internal
 */
enum StaffPermission: string
{
    case View = 'tickets.view';
    case Answer = 'tickets.answer';

    /** Answering is nothing without seeing. */
    public function isFor(mixed $staff): bool
    {
        return $staff instanceof Authorizable && $staff->can(self::View->value) && $staff->can($this->value);
    }

    /** @return list<Permission> */
    public static function all(): array
    {
        return [
            Permission::make(self::View->value, 'Read all tickets, with the notes and the name of the customer\'s plan', 'Tickets')->short('View tickets'),
            Permission::make(self::Answer->value, 'Answer and close tickets, write notes, and set who does what', 'Tickets')->short('Answer tickets'),
        ];
    }
}
