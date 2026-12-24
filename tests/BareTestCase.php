<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Tests;

use Sunrice\Admin\Panel;
use Sunrice\Admin\PanelProvider;
use Sunrice\Saas\CustomerPanelProvider;
use Sunrice\Saas\Facades\Saas;
use Workbench\App\Providers\AdminPanelProvider as WithStaff;
use Workbench\App\Providers\CustomerPanelProvider as WithCustomers;

/** An app that has the package, and neither of its plugins on a panel. */
abstract class BareTestCase extends TestCase
{
    protected function getPackageProviders($app): array
    {
        return [...array_diff(parent::getPackageProviders($app), [WithStaff::class, WithCustomers::class]), BareStaff::class, BareCustomers::class];
    }
}

final class BareStaff extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return Saas::staff($panel->path('admin'));
    }
}

final class BareCustomers extends CustomerPanelProvider
{
    protected function configure(Panel $panel): void
    {
        $panel->path('app')->brand('Acme');
    }
}
