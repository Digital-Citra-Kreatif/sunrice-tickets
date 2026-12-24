<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

/**
 * Whose turn it is in a ticket.
 *
 * @internal
 */
enum State: string
{
    /** Staff's. */
    case Open = 'open';

    /** The customer's. */
    case Answered = 'answered';

    case Closed = 'closed';
}
