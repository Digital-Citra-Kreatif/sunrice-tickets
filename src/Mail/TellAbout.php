<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Mail;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Notification;
use Sunrice\Tickets\Ticket;

/**
 * Something happened in a ticket: finds who gets a mail about it. In a job,
 * since that has the panel of staff, whatever panel it happened in.
 *
 * Each has a number. One that still waits when the same happens again says
 * nothing any more: the newer one does. And a customer can close and reply all
 * day, so of replies in a ticket there is one mail in ten minutes. The next
 * one waits for that, and isn't left out.
 *
 * @internal
 */
final class TellAbout implements ShouldQueue
{
    use Queueable;

    private const MINUTES_BETWEEN_REPLIES = 10;

    public readonly int $number;

    public function __construct(private readonly Occasion $occasion, private readonly int $ticket)
    {
        $this->number = self::outdate($occasion, $ticket);
        $next = $occasion === Occasion::Replied ? Cache::get(self::key('next', $ticket)) : null;
        is_numeric($next) && $this->delay(now()->setTimestamp((int) $next)); // Redis gives a number back as text.
    }

    public function handle(Recipients $recipients): void
    {
        $ticket = Ticket::query()->find($this->ticket);
        $people = $ticket === null || self::isOld($this->occasion, $this->ticket, $this->number) ? [] : $recipients->of($this->occasion, $ticket);
        if ($ticket === null || $people === []) {
            return;
        }
        if ($this->occasion === Occasion::Replied) {
            $next = now()->addMinutes(self::MINUTES_BETWEEN_REPLIES);
            Cache::put(self::key('next', $this->ticket), $next->getTimestamp(), $next);
        }
        Notification::send($people, new TicketMail($this->occasion, $ticket, $this->number));
    }

    /** Whatever waits about this says nothing any more. Gives the number of the next one. */
    public static function outdate(Occasion $occasion, int $ticket): int
    {
        Cache::add($key = self::key($occasion->value, $ticket), 0, now()->addDay());

        return (int) Cache::increment($key);
    }

    /** It couldn't be queued: one that waits already says it after all. */
    public function takeBack(): void
    {
        Cache::forget(self::key($this->occasion->value, $this->ticket));
    }

    /** Whether the same happened again since. A cache that forgot it says no: rather two mails than none. */
    public static function isOld(Occasion $occasion, int $ticket, int $number): bool
    {
        $last = Cache::get(self::key($occasion->value, $ticket));

        return is_numeric($last) && (int) $last > $number;
    }

    private static function key(string $what, int $ticket): string
    {
        return "sunrice-ticket-mail:{$ticket}:{$what}";
    }
}
