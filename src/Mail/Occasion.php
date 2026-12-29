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
    case Resolved = 'resolved';

    public function key(): string
    {
        return 'tickets.'.($this->isForStaff() ? 'staff.' : 'customer.').$this->value;
    }

    /** @return array{subject: string, heading: string, preheader: string, body: string} */
    public function message(string $locale): array
    {
        $id = ['id' => '{ticket}'];
        [$subject, $body] = match ($this) {
            self::Opened => [__('New ticket #:id', $id, $locale), __('A customer opened a new ticket.', [], $locale)],
            self::Replied => [__('New reply in ticket #:id', $id, $locale), __('The customer replied, and waits for an answer.', [], $locale)],
            self::Assigned => [__('Ticket #:id is yours', $id, $locale), __('A colleague gave you this ticket.', [], $locale)],
            self::Answered => [__('We answered ticket #:id', $id, $locale), __('Open the ticket to read our answer.', [], $locale)],
            self::Closing => [__('Ticket #:id closes soon', $id, $locale), __('We answered, and heard nothing since. So this ticket closes on :day.', ['day' => '{day}'], $locale)],
            self::Resolved => [__('Ticket #:id is closed', $id, $locale), __('Your ticket is closed.', [], $locale)],
        };

        return ['subject' => $subject, 'heading' => __('Hello,', [], $locale), 'preheader' => '', 'body' => '<p>'.e($body).'</p>'];
    }

    public function isForStaff(): bool
    {
        return in_array($this, [self::Opened, self::Replied, self::Assigned], true);
    }
}
