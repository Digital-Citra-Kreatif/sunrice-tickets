<?php

declare(strict_types=1);

namespace Workbench\App\Providers;

use Sunrice\Admin\Panel;
use Sunrice\Admin\PanelProvider;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Tickets\Tickets;

final class AdminPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return Tickets::staff(Saas::staff($panel->path('admin')));
    }
}
