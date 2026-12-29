<?php

declare(strict_types=1);

namespace Workbench\App;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;
use Sunrice\Saas\Workspaces\Workspace;
use Sunrice\Tickets\TicketSelect;
use Workbench\App\Models\User;

final class RelatedService implements TicketSelect
{
    public function label(): string
    {
        return __('Related service');
    }

    public function options(Authenticatable $customer, ?int $workspaceId, int $ownerId): array
    {
        if ($workspaceId === null || $customer->getAuthIdentifier() !== $ownerId) {
            return [];
        }

        return self::services($workspaceId, $ownerId)->orderBy('name')->pluck('name', 'id')->all();
    }

    public function forStaff(Authenticatable $viewer, ?int $workspaceId, int $ownerId, string $key): ?string
    {
        if ($workspaceId === null || ! $viewer instanceof User || ! $viewer->can('services.view')) {
            return null;
        }

        return self::services($workspaceId, $ownerId)->where('id', $key)->value('name');
    }

    private static function services(int $workspaceId, int $ownerId): Builder
    {
        return DB::table('services')->where('owner_id', $ownerId)->where('workspace_id', $workspaceId)
            ->whereIn('workspace_id', Workspace::query()->where('owner_id', $ownerId)->select('id'));
    }
}
