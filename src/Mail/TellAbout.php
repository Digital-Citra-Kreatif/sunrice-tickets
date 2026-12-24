<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Mail;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Notification;
use Sunrice\Tickets\Ticket;

/**
 * Something happened in a ticket: finds who gets a mail about it. In a job,
 * since that has the panel of staff, whatever panel it happened in.
 *
 * @internal
 */
final class TellAbout implements ShouldQueue
{
    use Queueable;

    public function __construct(private readonly Occasion $occasion, private readonly int $ticket) {}

    public function handle(Recipients $recipients): void
    {
        $ticket = Ticket::query()->find($this->ticket);
        if ($ticket !== null) {
            Notification::send($recipients->of($this->occasion, $ticket), new TicketMail($this->occasion, $ticket));
        }
    }
}
