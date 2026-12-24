<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * It is never edited. Its text can only be removed.
 *
 * @property int $id
 * @property int $ticket_id
 * @property int $author_id
 * @property Kind $kind
 * @property string|null $body
 * @property CarbonImmutable $created_at
 *
 * @internal
 */
final class Message extends Model
{
    public const UPDATED_AT = null;

    protected $table = 'support_messages';

    protected function casts(): array
    {
        return ['ticket_id' => 'integer', 'author_id' => 'integer', 'kind' => Kind::class, 'created_at' => 'immutable_datetime'];
    }

    /** @return HasMany<Attachment, $this> */
    public function files(): HasMany
    {
        return $this->hasMany(Attachment::class)->orderBy('id');
    }
}
