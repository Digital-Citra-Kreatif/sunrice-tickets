<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Sunrice\Saas\Facades\Saas;

/** @api */
final class Tickets
{
    /** Bound for as long as one request or job, so a worker sees that `migrate` has run. */
    public const READY = 'sunrice-tickets.ready';

    /** Whether there are tickets now: customers exist, staff turned tickets on, and `migrate` has run. */
    public static function areOn(): bool
    {
        return Saas::multiTenant() && app(TicketSettings::class)->tickets && app(self::READY) === true;
    }
}
