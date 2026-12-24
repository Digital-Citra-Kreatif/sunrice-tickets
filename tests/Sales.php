<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Tests;

use Sunrice\Saas\Billing\BillingSettings;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Limits\AccessSettings;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\PlanSettings;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Plans\SubscriptionStatus;
use Workbench\App\Models\User;

/**
 * Plans, invoices and limits. Sunrice SaaS has no public way to set them up in
 * a test, so this uses its models, and nothing else in the package does.
 */
final class Sales
{
    /** What a plan has room for isn't asked in these tests. */
    public static function noLimits(): void
    {
        app(AccessSettings::class)->fill(['freeLimits' => ['workspaces' => null]])->save();
    }

    public static function plan(User $user, string $name = 'Studio', SubscriptionStatus $status = SubscriptionStatus::Active): void
    {
        Subscriptions::start($user->id, self::product($name), Interval::Month)->forceFill(['status' => $status])->save();
    }

    /** A plan that is over. */
    public static function ended(User $user): void
    {
        self::plan($user, status: SubscriptionStatus::Ended);
    }

    /** A plan that wasn't paid in time. */
    public static function late(User $user): void
    {
        self::plan($user, status: SubscriptionStatus::Grace);
    }

    /** An invoice to pay. */
    public static function owes(User $user): void
    {
        (new BillingSettings)->fill(['billing' => true, 'sellerName' => 'PT Contoh Jaya', 'sellerAddress' => 'Jalan Melati 5', 'sellerEmail' => 'billing@example.com'])->save();
        (new PlanSettings)->fill(['plans' => true])->save();
        Invoices::issue($user->id, self::product('Studio')->id, Interval::Month, []);
    }

    private static function product(string $name): Product
    {
        return Product::query()->forceCreate(['name' => $name, 'includes' => [], 'monthly_price' => 100_000]);
    }
}
