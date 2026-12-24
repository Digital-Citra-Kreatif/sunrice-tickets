<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Sunrice\Admin\Panel;
use Sunrice\Saas\Facades\Saas;

/** @api */
final class Tickets
{
    /** Bound for as long as one request or job, so a worker sees that `migrate` has run. */
    public const READY = 'sunrice-tickets.ready';

    /**
     * Adds tickets to the panel of staff, in multi-tenant only:
     *
     *     return Tickets::staff(Saas::staff($panel->path('admin')));
     *
     * In single tenant the plugin is left out, not added empty: Sunrice Admin
     * deletes the permissions a plugin on the panel no longer declares, and
     * leaves those of a plugin it doesn't know to the roles that hold them.
     */
    public static function staff(Panel $panel): Panel
    {
        return Saas::multiTenant() ? $panel->plugin(TicketsStaffPlugin::make()) : $panel;
    }

    /** Whether there are tickets now: customers exist, staff turned tickets on, and `migrate` has run. */
    public static function areOn(): bool
    {
        return Saas::multiTenant() && app(TicketSettings::class)->tickets && app(self::READY) === true;
    }
}
