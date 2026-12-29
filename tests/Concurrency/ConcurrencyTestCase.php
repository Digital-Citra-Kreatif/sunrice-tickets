<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Tests\Concurrency;

use Closure;
use Illuminate\Support\Facades\DB;
use Sunrice\Tickets\Tests\TestCase;
use Throwable;
use Workbench\App\Models\User;

/**
 * Two real requests at the same time, each with its own connection to MySQL.
 * They see only what is committed, so there is no transaction to roll back: a
 * test removes the rows it made.
 */
abstract class ConcurrencyTestCase extends TestCase
{
    protected function setUp(): void
    {
        if (! in_array(getenv('DB_CONNECTION'), ['mysql', 'mariadb'], true) || ! function_exists('pcntl_fork')) {
            $this->markTestSkipped('Needs MySQL and pcntl.');
        }
        parent::setUp();
    }

    protected function connectionsToTransact(): array
    {
        return [];
    }

    protected function tearDown(): void
    {
        if ($this->app !== null) {
            $people = User::query()->where('email', 'like', '%@race.example.com')->pluck('id');
            $tickets = DB::table('support_tickets')->whereIn('opener_id', $people);
            DB::table('support_files')->whereIn('message_id', DB::table('support_messages')->whereIn('ticket_id', $tickets->clone()->select('id'))->select('id'))->delete();
            DB::table('support_messages')->whereIn('ticket_id', $tickets->clone()->select('id'))->delete();
            $tickets->delete();
            DB::table('sunrice_activity')->where('subject_type', 'ticket')->delete();
            DB::table('sn_deliveries')->where('event', 'like', 'tickets.%')->delete();
            DB::table('permissions')->delete();
            DB::table('saas_workspaces')->whereIn('owner_id', $people)->delete();
            User::query()->whereKey($people)->delete();
        }
        parent::tearDown();
    }

    /**
     * The first has done its work and not committed yet when the second begins.
     *
     * @param  Closure(): mixed  $first
     * @param  Closure(): mixed  $second
     * @return array{bool, string} whether the second waited for the first, and what came of it: "ok", or the class of the exception
     */
    protected function during(Closure $first, Closure $second): array
    {
        DB::disconnect(); // A connection can't be shared with a child.
        $file = (string) tempnam(sys_get_temp_dir(), 'tickets-race-');
        $child = pcntl_fork();
        if ($child === 0) {
            while (! file_exists("{$file}.go")) {
                usleep(500);
            }
            try {
                $second();
                $result = 'ok';
            } catch (Throwable $e) {
                $result = $e::class;
            }
            file_put_contents($file, $result);
            posix_kill(posix_getpid(), SIGKILL); // Not the test runner's own shutdown.
        }

        $waited = DB::transaction(function () use ($first, $file): bool {
            $first();
            touch("{$file}.go");
            usleep(500_000); // Long enough for the second to be done, if nothing held it.

            return file_get_contents($file) === '';
        });
        pcntl_waitpid($child, $status);
        $result = (string) file_get_contents($file);
        array_map(unlink(...), [$file, "{$file}.go"]);

        return [$waited, $result];
    }
}
