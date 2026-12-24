<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Illuminate\Support\Facades\Schema;
use Illuminate\Support\ServiceProvider;
use Sunrice\Saas\Facades\Saas;

final class TicketsServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // Made last, so the other tables are there too.
        $this->app->scoped(Tickets::READY, fn (): bool => Schema::hasTable('support_files'));
    }

    public function boot(): void
    {
        $this->loadMigrationsFrom(__DIR__.'/../database/migrations');
        if ($this->app->runningInConsole()) {
            $this->publishes([dirname(__DIR__).'/dist' => public_path('vendor/sunrice-tickets')], ['tickets-assets', 'laravel-assets']);
        }
        if (Saas::multiTenant()) {
            $this->loadJsonTranslationsFrom(__DIR__.'/../lang');
        }
    }
}
