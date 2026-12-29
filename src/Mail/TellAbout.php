<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Mail;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use RuntimeException;
use Sunrice\Notifications\Context;
use Sunrice\Notifications\Engine;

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

    // Jobs already on the queue at upgrade have neither property.
    private ?string $tenant = null;

    private ?string $identity = null;

    public function __construct(private readonly Occasion $occasion, private readonly int $ticket)
    {
        $this->tenant = app(Context::class)->tenant();
        $this->identity = (string) Str::uuid();
        $this->number = self::outdate($occasion, $ticket);
        $next = $occasion === Occasion::Replied ? Cache::get(self::key('next', $ticket)) : null;
        is_numeric($next) && $this->delay(now()->setTimestamp((int) $next)); // Redis gives a number back as text.
    }

    public function handle(): void
    {
        $tenant = $this->tenant ?? 'single';
        app(Context::class)->run($tenant, function () use ($tenant): void {
            if (app(Context::class)->tenant() !== $tenant) {
                throw new RuntimeException('Notification tenant mismatch.');
            }
            $this->notify();
        });
    }

    private function notify(): void
    {
        $recipients = app(Recipients::class);
        $ticket = $recipients->ticket($this->ticket);
        $people = $ticket === null || self::isOld($this->occasion, $this->ticket, $this->number) ? [] : $recipients->of($this->occasion, $ticket);
        if ($ticket === null || $people === []) {
            return;
        }
        if ($this->occasion === Occasion::Replied) {
            $next = now()->addMinutes(self::MINUTES_BETWEEN_REPLIES);
            Cache::put(self::key('next', $this->ticket), $next->getTimestamp(), $next);
        }
        // While upgrading an installation without the engine tables, keep
        // the original queue path. Never fall back on a disabled or failed rule.
        if (! Schema::hasTable('sn_rules')) {
            if (app(Context::class)::class !== Context::class) {
                throw new RuntimeException('Tenant mail needs the notification tables.');
            }
            if ($this->occasion !== Occasion::Resolved) {
                Notification::send($people, new TicketMail($this->occasion, $ticket, $this->number));
            }

            return;
        }
        $identity = $this->identity ?? "legacy:{$this->ticket}:{$this->number}";
        app(Engine::class)->dispatch($this->occasion->key(), new TicketNotice($this->occasion, $ticket, $this->number, $identity, $people));
    }

    /** Capture the answer under the ticket lock. A later answer has its own number. */
    public static function seen(int $ticket): void
    {
        $key = self::key(Occasion::Answered->value, $ticket);
        $number = rescue(fn () => Cache::get($key));
        if (is_numeric($number)) {
            DB::afterCommit(fn () => rescue(fn () => Cache::put("{$key}:seen:{$number}", true, now()->addDay())));
        }
    }

    /** Whatever waits about this says nothing any more. Gives the number of the next one. */
    public static function outdate(Occasion $occasion, int $ticket): int
    {
        // A seen marker may outlive its counter.
        $start = $occasion === Occasion::Answered ? (int) (microtime(true) * 1_000_000) : 0;
        Cache::add($key = self::key($occasion->value, $ticket), $start, now()->addDay());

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
        $last = Cache::get($key = self::key($occasion->value, $ticket));

        return is_numeric($last) && ((int) $last > $number ||
            ($occasion === Occasion::Answered && Cache::has("{$key}:seen:{$number}")));
    }

    private static function key(string $what, int $ticket): string
    {
        $context = app(Context::class);
        $scope = $context->tenant() === 'single' ? '' : $context->scope().':';

        return "sunrice-ticket-mail:{$scope}{$ticket}:{$what}";
    }
}
