<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\ServiceProvider;
use Sunrice\Account\Events\Anonymized;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Support\PackageConfig;
use Sunrice\Notifications\Registry;
use Sunrice\Tickets\Mail\Occasion;
use Sunrice\Tickets\Mail\TicketNotice;
use Sunrice\Tickets\Staff\Colleagues;

final class TicketsServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        PackageConfig::merge($this->app, __DIR__.'/../config/sunrice-tickets.php', 'sunrice-tickets'); // A file of the app needn't have every key.
        $this->app->scoped(Colleagues::class);
        $this->callAfterResolving(Registry::class, static function (Registry $registry): void {
            foreach (Occasion::cases() as $occasion) {
                $registry->register(TicketNotice::definition($occasion));
            }
        });
        // An existing installation may still be waiting for the fields migration.
        $this->app->scoped(Tickets::READY, fn (): bool => Schema::hasTable('support_files') && Schema::hasColumn('support_tickets', 'fields'));
    }

    public function boot(): void
    {
        $this->loadMigrationsFrom(__DIR__.'/../database/migrations');
        if ($this->app->runningInConsole()) {
            $this->commands([TickCommand::class]);
            $this->publishes([dirname(__DIR__).'/config/sunrice-tickets.php' => config_path('sunrice-tickets.php')], 'tickets-config');
            $this->publishes([dirname(__DIR__).'/dist' => public_path('vendor/sunrice-tickets')], ['tickets-assets', 'laravel-assets']);
        }
        // Also in single tenant: a removal that failed is tried again there too.
        $this->callAfterResolving(Schedule::class, fn (Schedule $schedule) => $schedule->command('tickets:tick')->hourly()->withoutOverlapping(60));
        // Also in single tenant and while tickets are off: somebody's right doesn't wait for a switch.
        Event::listen(Anonymized::class, fn (Anonymized $event) => $this->forget($event->user));
        // One that is only put away still exists, and can come back.
        Event::listen('eloquent.deleted: *', fn (string $name, array $payload) => ($payload[0] ?? null) instanceof Model && ! $payload[0]->exists && $this->forget($payload[0]));
    }

    /** Somebody's account is gone, or everything that says whose it is. */
    private function forget(mixed $person): void
    {
        $user = $person instanceof Model && $this->app->bound(Panel::class) ? $this->app->make(Panel::class)->getUserModel() : null;
        if ($user !== null && $person instanceof $user && Schema::hasTable('support_files')) {
            $this->app->make(Conversation::class)->forget(People::id($person));
        }
    }
}
