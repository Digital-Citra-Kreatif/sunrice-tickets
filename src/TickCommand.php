<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Closure;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Builder;

/**
 * Scheduled every hour. Two at once do no harm: each ticket is
 * locked, and only then is asked whether it is time.
 *
 * @internal
 */
final class TickCommand extends Command
{
    protected $signature = 'tickets:tick';

    protected $description = 'Close the answered tickets that nobody replied to, and tell the customers two days before';

    private int $failed = 0;

    public function handle(Conversation $conversation, Closing $closing): int
    {
        $this->failed = 0; // One command can run more than once in a process.
        if (app(Tickets::READY) === true) {
            // What a removal left behind, also while tickets are off and in single tenant.
            array_map(fn (int $person) => rescue(fn () => $conversation->forget($person)), rescue($conversation->leftBehind(...), []));
            rescue($conversation->dropFiles(...));
        }
        if (! Tickets::areOn()) {
            $this->components->info('Tickets are off: there is nothing to do.');

            return self::SUCCESS;
        }
        $closed = $this->each($closing->toClose(), $conversation->expire(...));
        $told = $this->each($closing->toWarn(), $conversation->warn(...));
        $this->components->info("Closed: {$closed}. Told that it closes: {$told}.");
        if ($this->failed > 0) {
            $this->components->error("It failed for {$this->failed}, which stay as they are until it works. The error log says why.");
        }

        return $this->failed === 0 ? self::SUCCESS : self::FAILURE;
    }

    /**
     * One that fails doesn't hold up the others.
     *
     * @param  Builder<Ticket>  $tickets
     * @param  Closure(int): bool  $do
     */
    private function each(Builder $tickets, Closure $do): int
    {
        $done = 0;
        foreach ($tickets->select('id')->lazyById(500) as $ticket) {
            $result = rescue(fn (): bool => $do($ticket->id));
            $done += (int) $result;
            $this->failed += (int) ($result === null);
        }

        return $done;
    }
}
