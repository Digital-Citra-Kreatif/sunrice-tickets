<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Illuminate\Database\Eloquent\Builder;

/**
 * When an answered ticket closes by itself: some days after the last answer,
 * and never without a mail that says so shortly before. A mail that is older
 * than it should be is from before the command stood still, or tickets were
 * off. Then the customer is told again, and has the same time once more.
 *
 * Not final: the tests put wrong ones in its place, and have to notice.
 *
 * @internal
 */
class Closing
{
    /** Days between the mail and the end. */
    private const NOTICE = 2;

    /** Days that a mail counts. */
    private const COUNTS = 4;

    /** @return Builder<Ticket> */
    public function toWarn(): Builder
    {
        return $this->answered(self::NOTICE)->where(fn (Builder $query) => $query->whereNull('warned_at')->orWhere('warned_at', '<', now()->subDays(self::COUNTS)));
    }

    /** @return Builder<Ticket> */
    public function toClose(): Builder
    {
        return $this->answered()->whereBetween('warned_at', [now()->subDays(self::COUNTS), now()->subDays(self::NOTICE)]);
    }

    /** The day until which a customer who was told has, in the language of now: "27 December 2026". */
    public static function day(Ticket $ticket, ?string $locale = null): string
    {
        $zone = config('sunrice-admin.timezone');

        return ($ticket->warned_at ?? now()->toImmutable())->addDays(self::NOTICE)->setTimezone(is_string($zone) && $zone !== '' ? $zone : now()->getTimezone())->settings(['locale' => $locale ?? app()->getLocale()])->isoFormat('D MMMM YYYY');
    }

    /**
     * Whose last answer is so old, by the setting of now.
     *
     * @return Builder<Ticket>
     */
    private function answered(int $before = 0): Builder
    {
        return Ticket::query()->where('state', State::Answered)->where('turned_at', '<=', now()->subDays(app(TicketSettings::class)->closeDays - $before));
    }
}
