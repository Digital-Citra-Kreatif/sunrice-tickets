<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Mail;

/**
 * What somebody gets a mail about.
 *
 * @internal
 */
enum Occasion: string
{
    /** To staff. */
    case Opened = 'opened';
    case Replied = 'replied';
    case Assigned = 'assigned';

    /** To customers. */
    case Answered = 'answered';
    case Closing = 'closing';

    public function isForStaff(): bool
    {
        return in_array($this, [self::Opened, self::Replied, self::Assigned], true);
    }
}
