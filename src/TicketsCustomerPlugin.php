<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Illuminate\Support\Facades\Route;
use Sunrice\Admin\Assets\PluginBundle;
use Sunrice\Admin\BasePlugin;
use Sunrice\Admin\Navigation\NavigationItem;
use Sunrice\Admin\Panel;
use Sunrice\Tickets\Http\CustomerTicketsController;
use Sunrice\Tickets\Http\EnsureOn;
use Sunrice\Tickets\Http\RefuseImpersonation;

/**
 * Help in the customer panel, in configure() of its provider:
 *
 *     $panel->path('app')->plugin(TicketsCustomerPlugin::make());
 *
 * @api
 */
final class TicketsCustomerPlugin extends BasePlugin
{
    /** Its routes, whatever their address. */
    public const ROUTES = 'sunrice.customer.tickets.';

    private string $path = 'tickets';

    /** Where in the panel the pages are. */
    public function path(string $path): self
    {
        $this->path = trim($path, '/');

        return $this;
    }

    public function id(): string
    {
        return 'tickets-customer';
    }

    public function register(Panel $panel): void
    {
        Tickets::loadWords();
        $panel->navigation(NavigationItem::make('tickets-customer.help')->label('Help')->url($this->path)->icon('life-buoy')->sort(220)->visible(fn (): bool => Tickets::areOn()));
        $panel->routes(function (): void {
            Route::controller(CustomerTicketsController::class)->prefix($this->path)->name('tickets.')->middleware(EnsureOn::class)->where(['ticket' => '[0-9]{1,18}', 'file' => '[0-9]{1,18}'])->group(function (): void {
                Route::get('/', 'index')->name('index');
                Route::get('new', 'create')->name('create');
                Route::get('{ticket}', 'show')->name('show');
                Route::get('{ticket}/files/{file}', 'file')->name('file');
                Route::middleware(RefuseImpersonation::class)->group(function (): void {
                    Route::post('/', 'store')->name('store');
                    Route::post('{ticket}/reply', 'reply')->name('reply');
                    Route::post('{ticket}/close', 'close')->name('close');
                });
            });
        });
        $panel->bundle(self::bundle());
    }

    /** @internal the pages of customers and of staff */
    public static function bundle(): PluginBundle
    {
        return PluginBundle::make('tickets')->named('Sunrice Tickets')
            ->publishedFrom(dirname(__DIR__).'/dist', public_path('vendor/sunrice-tickets'))->module('admin.js')->style('admin.css')->pages('Tickets/');
    }
}
