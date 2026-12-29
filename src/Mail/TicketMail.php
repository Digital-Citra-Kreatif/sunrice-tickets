<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Mail;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\HtmlString;
use Sunrice\Admin\Support\PanelLocale;
use Sunrice\Notifications\RichText;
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

    /** @var array<string, string> Empty on mail queued before the upgrade. */
    private array $copy = [];

    // Already queued notifications have no version flag.
    private bool $legacy = true;

    /** @param array<string, string> $copy */
    public function __construct(protected readonly Occasion $occasion, Ticket $ticket, protected readonly int $number, array $copy = [], bool $legacy = false)
    {
        parent::__construct();
        $this->legacy = $legacy;
        $this->copy = $copy;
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
        return ! TellAbout::isOld($this->occasion, $this->ticket, $this->number, $this->legacy) && array_any(app(Recipients::class)->of($this->occasion, Ticket::query()->find($this->ticket)), fn (Model|AnonymousNotifiable $now): bool => match (true) {
            $now instanceof Model => $person instanceof Model && $now->is($person),
            default => $person instanceof AnonymousNotifiable && $now->routes === $person->routes,
        });
    }

    public function toMail(): MailMessage
    {
        $tokens = ['{ticket}' => (string) $this->ticket];
        if ($this->occasion === Occasion::Closing) {
            $tokens['{day}'] = Closing::day(Ticket::query()->findOrFail($this->ticket));
        }
        $message = $this->copy + $this->occasion->message(app()->getLocale());
        $subject = strtr($message['subject'], $tokens);
        $mail = $this->message(trim((string) preg_replace('/[[:cntrl:]]+/', ' ', $subject)));
        if (isset($this->copy['heading'])) {
            $mail->greeting(addcslashes(strtr($message['heading'], $tokens), "\\\r\n[]*_\x60"));
        }
        if ($message['preheader'] !== '') {
            $mail->line(new HtmlString('<span style="display:none">'.self::coded(['text' => strtr($message['preheader'], $tokens)])['text'].'</span>'));
        }
        $body = strtr($message['body'], $tokens);
        if (isset($this->copy['body'])) {
            // Rebuild formatting, then prevent Markdown from turning edited text into links.
            $mail->line(new HtmlString((string) preg_replace_callback('/[^<>]+(?=<|$)/u', static fn (array $text): string => self::coded(['text' => html_entity_decode($text[0])])['text'], RichText::clean($body))));
        } else {
            $mail->line(html_entity_decode(strip_tags($body)));
        }
        if ($this->occasion === Occasion::Closing) {
            $mail->line(__('Do you still need help? Reply before that day. Is it solved? Then you need not do anything.'));
        }
        $closed = in_array($this->occasion, [Occasion::Answered, Occasion::Resolved], true) ? Ticket::query()->where('state', State::Closed)->find($this->ticket) : null;

        return $mail->action(__('Open the ticket'), $this->url('tickets.show', ['ticket' => $this->ticket], ...($this->occasion->isForStaff() ? ['admin'] : [])))
            ->line(match ($closed?->takesReplies()) {
                null => __('We don\'t read replies to this email. Write in the ticket instead.'),
                true => __('This ticket is closed. Do you still need help? Write in the ticket, and it opens again. We don\'t read replies to this email.'),
                false => __('This ticket is closed. Do you still need help? Open a new one. We don\'t read replies to this email.'),
            });
    }
}
