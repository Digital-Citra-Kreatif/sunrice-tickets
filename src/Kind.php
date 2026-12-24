<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

/**
 * Whose message it is.
 *
 * @internal
 */
enum Kind: string
{
    case Customer = 'customer';

    case Staff = 'staff';

    /** Between staff. It never leaves the staff panel. */
    case Note = 'note';

    /**
     * What customers read. A kind that isn't named here stays inside.
     *
     * @return list<self>
     */
    public static function forCustomers(): array
    {
        return [self::Customer, self::Staff];
    }
}
