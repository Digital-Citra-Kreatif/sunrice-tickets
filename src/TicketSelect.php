<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Illuminate\Contracts\Auth\Authenticatable;

/** An optional choice on a new ticket. Labels are plain text in the current locale.
 *
 * @api
 */
interface TicketSelect
{
    public function label(): string;

    /**
     * Only choices this customer may see now. Used again on submission and on
     * the detail page. For an account ticket the owner is the opener.
     *
     * @return array<int|string, string> stable key => label
     */
    public function options(Authenticatable $customer, ?int $workspaceId, int $ownerId): array;

    /** Return null when the record is gone or the viewer may not see it. */
    public function forStaff(Authenticatable $viewer, ?int $workspaceId, int $ownerId, string $key): ?string;
}
