<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A file with a message. What it was called is not kept: that is one more text
 * of a stranger.
 *
 * @property int $id
 * @property int $message_id
 * @property string $path
 * @property string $kind "jpg" or "pdf"
 * @property int $bytes
 *
 * @internal
 */
final class Attachment extends Model
{
    public $timestamps = false;

    protected $table = 'support_files';

    protected function casts(): array
    {
        return ['message_id' => 'integer', 'bytes' => 'integer'];
    }

    /** @return BelongsTo<Message, $this> */
    public function message(): BelongsTo
    {
        return $this->belongsTo(Message::class);
    }
}
