<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Tests;

abstract class SingleTenantTestCase extends TestCase
{
    protected bool $multiTenant = false;
}
