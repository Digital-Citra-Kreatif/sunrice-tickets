<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Mail;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Notification;
use Sunrice\Tickets\CustomerTickets;
use Sunrice\Tickets\Kind;
use Sunrice\Tickets\People;
use Sunrice\Tickets\Staff\Colleagues;
use Sunrice\Tickets\State;
use Sunrice\Tickets\Ticket;
use Sunrice\Tickets\Tickets;
use Sunrice\Tickets\TicketSettings;

/**
 * Who gets a mail, as it is now. It is asked twice: when there is something to
 * say, and again when the mail is sent. Whoever it doesn't name by then gets
 * nothing. Only a job asks it: in a request of customers nobody has a
 * permission of staff.
 *
 * Not final: the tests put wrong ones in its place, and have to notice.
 *
 * @internal
 */
class Recipients
{
    public function __construct(protected readonly CustomerTickets $tickets) {}

    public function ticket(int $id): ?Ticket
    {
        return Ticket::query()->find($id);
    }

    /** @return list<Model|AnonymousNotifiable> */
    public function of(Occasion $occasion, ?Ticket $ticket): array
    {
        // A ticket that went on meanwhile needs no mail about how it was.
        return $ticket === null || ! Tickets::areOn() ? [] : match ($occasion) {
            Occasion::Opened => $ticket->state === State::Open ? $this->desk() : [],
            Occasion::Replied => $ticket->state === State::Open ? ($this->assignee($ticket) ?: $this->desk()) : [],
            Occasion::Assigned => $ticket->state !== State::Closed ? $this->assignee($ticket) : [],
            // Also when it is closed since: a customer who did that themselves has outdated the mail.
            Occasion::Answered => $ticket->state !== State::Open && ! $ticket->isRemoved() ? $this->customers($ticket) : [],
            Occasion::Resolved => $ticket->state === State::Closed && ! $ticket->isRemoved() ? $this->customers($ticket) : [],
            Occasion::Closing => $ticket->state === State::Answered && $ticket->warned_at !== null ? $this->customers($ticket) : [],
        };
    }

    /**
     * Who wrote in it and can read it now. When nobody of them can, whoever
     * can: that is the owner.
     *
     * @return list<Model>
     */
    protected function customers(Ticket $ticket): array
    {
        $readers = $this->tickets->readers($ticket);
        $wrote = $ticket->messages()->where('kind', Kind::Customer)->distinct()->pluck('author_id')->all();

        return array_values(array_filter($readers, fn (Model $reader): bool => in_array(People::id($reader), $wrote, true))) ?: $readers;
    }

    /**
     * Unless they no longer may answer: then it is nobody's.
     *
     * @return list<Model>
     */
    protected function assignee(Ticket $ticket): array
    {
        $person = Colleagues::recipient($ticket->assignee_id);

        return $person === null ? [] : [$person];
    }

    /** @return list<AnonymousNotifiable> the address of all staff together, when there is one */
    protected function desk(): array
    {
        $address = app(TicketSettings::class)->address;

        return $address === '' ? [] : [Notification::route('mail', $address)];
    }
}
