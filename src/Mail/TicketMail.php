<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Mail;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Notifications\Messages\MailMessage;
use Sunrice\Admin\Support\PanelLocale;
use Sunrice\Saas\Mail\CustomerMail;
use Sunrice\Tickets\Closing;
use Sunrice\Tickets\State;
use Sunrice\Tickets\Ticket;

/**
 * That there is something to read, and where. Nothing of what is in the
 * ticket, neither subject nor category nor workspace: a mailbox is read by
 * others too, and a mail stays when somebody may no longer see the ticket.
 *
 * @internal
 */
final class TicketMail extends CustomerMail
{
    protected readonly int $ticket;

    public function __construct(protected readonly Occasion $occasion, Ticket $ticket, protected readonly int $number)
    {
        parent::__construct();
        $this->ticket = $ticket->id;
        // Not that of who causes it: a colleague who works in English answers an Indonesian customer.
        $this->locale($occasion->isForStaff() ? PanelLocale::default() : $ticket->locale);
    }

    /** Signed with the name of the panel of who gets it. */
    protected function isForStaff(): bool
    {
        return $this->occasion->isForStaff();
    }

    /** Whether they would still get it now, and no newer one says the same. */
    protected function isTrue(object $person): bool
    {
        return ! TellAbout::isOld($this->occasion, $this->ticket, $this->number) && array_any(app(Recipients::class)->of($this->occasion, Ticket::query()->find($this->ticket)), fn (Model|AnonymousNotifiable $now): bool => match (true) {
            $now instanceof Model => $person instanceof Model && $now->is($person),
            default => $person instanceof AnonymousNotifiable && $now->routes === $person->routes,
        });
    }

    public function toMail(): MailMessage
    {
        $id = ['id' => $this->ticket];
        $mail = match ($this->occasion) {
            Occasion::Opened => $this->message(__('New ticket #:id', $id))->line(__('A customer opened a new ticket.')),
            Occasion::Replied => $this->message(__('New reply in ticket #:id', $id))->line(__('The customer replied, and waits for an answer.')),
            Occasion::Assigned => $this->message(__('Ticket #:id is yours', $id))->line(__('A colleague gave you this ticket.')),
            Occasion::Answered => $this->message(__('We answered ticket #:id', $id))->line(__('Open the ticket to read our answer.')),
            Occasion::Closing => $this->closing(),
        };
        // Closed since the answer: there is no other mail about that, so this one says how to go on.
        $closed = $this->occasion === Occasion::Answered ? Ticket::query()->where('state', State::Closed)->find($this->ticket) : null;

        return $mail->action(__('Open the ticket'), $this->url('tickets.show', ['ticket' => $this->ticket], ...($this->occasion->isForStaff() ? ['admin'] : [])))
            ->line(match ($closed?->takesReplies()) {
                null => __('We don\'t read replies to this email. Write in the ticket instead.'),
                true => __('This ticket is closed. Do you still need help? Write in the ticket, and it opens again. We don\'t read replies to this email.'),
                false => __('This ticket is closed. Do you still need help? Open a new one. We don\'t read replies to this email.'),
            });
    }

    private function closing(): MailMessage
    {
        $day = Closing::day(Ticket::query()->findOrFail($this->ticket));

        return $this->message(__('Ticket #:id closes soon', ['id' => $this->ticket]))
            ->line(__('We answered, and heard nothing since. So this ticket closes on :day.', ['day' => $day]))
            ->line(__('Do you still need help? Reply before that day. Is it solved? Then you need not do anything.'));
    }
}
