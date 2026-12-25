<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Collection;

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

    /** So many are on a page at first, and come with each "Show older messages". */
    private const PAGE = 100;

    protected $table = 'support_messages';

    protected function casts(): array
    {
        return ['ticket_id' => 'integer', 'author_id' => 'integer', 'kind' => Kind::class, 'created_at' => 'immutable_datetime'];
    }

    /**
     * The last of these messages with their files, the oldest first, and how
     * many to ask for to see older ones: null when these are all.
     *
     * @param  HasMany<self, Ticket>  $messages
     * @param  int  $most  as a page asked for it
     * @param  list<string>  $columns
     * @return array{Collection<int, self>, int|null}
     */
    public static function latest(HasMany $messages, int $most, array $columns = ['*']): array
    {
        $most = min(max($most, self::PAGE), 100_000);
        $found = $messages->with('files')->orderByDesc('id')->limit($most + 1)->get($columns);

        return [$found->take($most)->reverse()->values()->toBase(), $found->count() > $most ? $most + self::PAGE : null];
    }

    /** @return HasMany<Attachment, $this> */
    public function files(): HasMany
    {
        return $this->hasMany(Attachment::class)->orderBy('id');
    }
}
