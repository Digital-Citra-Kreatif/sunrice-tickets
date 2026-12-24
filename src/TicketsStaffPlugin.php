<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Illuminate\Support\Facades\Route;
use Sunrice\Admin\BasePlugin;
use Sunrice\Admin\Dashboard\Widget;
use Sunrice\Admin\Navigation\NavigationItem;
use Sunrice\Admin\Panel;
use Sunrice\Tickets\Http\EnsureOn;
use Sunrice\Tickets\Http\RefuseImpersonation;
use Sunrice\Tickets\Http\StaffTicketsController;
use Sunrice\Tickets\Staff\StaffPermission;
use Sunrice\Tickets\Staff\StaffTickets;

/**
 * Tickets in the panel of staff. Apps add it with Tickets::staff($panel),
 * which looks at the mode.
 *
 * @internal
 */
final class TicketsStaffPlugin extends BasePlugin
{
    public const ROUTES = 'sunrice.admin.tickets.';

    public function id(): string
    {
        return 'tickets';
    }

    public function register(Panel $panel): void
    {
        Tickets::loadWords();
        $panel->permissions(...StaffPermission::all());
        // Admin's "administrator" gets every permission there is. These wait until someone gives them.
        $panel->defaultRole('administrator', ['!tickets.*']);
        $panel->privilegedPermissions('tickets.*');
        $panel->settings(TicketSettings::class);

        $panel->navigation(NavigationItem::make('tickets.tickets')->label('Tickets')->url('tickets')->icon('life-buoy')->group('SaaS')->permission(StaffPermission::View->value)->visible(Tickets::areOn(...)));
        $panel->routes(self::routes(...));
        $panel->widgets(Widget::notice('tickets.waiting')->title('Tickets')->visible(StaffPermission::Answer->isFor(...))->data(self::waiting(...)));
        $panel->bundle(TicketsCustomerPlugin::bundle());
    }

    private static function routes(): void
    {
        Route::controller(StaffTicketsController::class)->prefix('tickets')->name('tickets.')->middleware([EnsureOn::class, 'can:'.StaffPermission::View->value])->where(['ticket' => '[0-9]{1,18}', 'file' => '[0-9]{1,18}'])->group(function (): void {
            Route::get('/', 'index')->name('index');
            Route::get('{ticket}', 'show')->name('show');
            Route::get('{ticket}/files/{file}', 'file')->name('file');
            Route::middleware(['can:'.StaffPermission::Answer->value, RefuseImpersonation::class])->group(function (): void {
                Route::post('{ticket}/answer', 'answer')->name('answer');
                Route::post('{ticket}/note', 'note')->name('note');
                Route::post('{ticket}/close', 'close')->name('close');
                Route::patch('{ticket}', 'update')->name('update');
            });
        });
    }

    /** @return array{text: string, url: string, label: string}|null */
    private static function waiting(): ?array
    {
        $count = Tickets::areOn() ? app(StaffTickets::class)->waiting()->count() : 0;

        return $count === 0 ? null : [
            'text' => $count === 1 ? __('1 customer waits for an answer.') : __(':count tickets wait for an answer.', ['count' => $count]),
            'url' => 'tickets', 'label' => __('Open tickets'),
        ];
    }
}
