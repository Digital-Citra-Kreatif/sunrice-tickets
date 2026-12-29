<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * One question with its conversation. Nothing of it is mass assigned, and only
 * Conversation writes it.
 *
 * @property int $id
 * @property int|null $workspace_id
 * @property int|null $owner_id
 * @property int $opener_id
 * @property string $locale
 * @property string|null $subject
 * @property string|null $category
 * @property array<string, string>|null $fields
 * @property State $state
 * @property CarbonImmutable $turned_at
 * @property CarbonImmutable|null $warned_at
 * @property int $priority
 * @property int|null $assignee_id
 *
 * @internal
 */
final class Ticket extends Model
{
    protected $table = 'support_tickets';

    protected function casts(): array
    {
        return [
            'workspace_id' => 'integer', 'owner_id' => 'integer', 'opener_id' => 'integer', 'priority' => 'integer', 'assignee_id' => 'integer',
            'fields' => 'array', 'state' => State::class, 'turned_at' => 'immutable_datetime', 'warned_at' => 'immutable_datetime',
        ];
    }

    /** @return HasMany<Message, $this> notes included: customers get theirs from CustomerTickets */
    public function messages(): HasMany
    {
        return $this->hasMany(Message::class);
    }

    /** Another turn begins now. */
    public function turn(State $state): self
    {
        return $this->forceFill(['state' => $state, 'turned_at' => now(), 'warned_at' => null]);
    }

    /** Whether who opened it is gone, and the texts with them. It is closed for good. */
    public function isRemoved(): bool
    {
        return $this->subject === null;
    }

    /** Whether a customer can write in it. A closed one opens again with that, until some days after it was closed. */
    public function takesReplies(): bool
    {
        $days = app(TicketSettings::class)->reopenDays;

        return ! $this->isRemoved() && ($this->state !== State::Closed || ($days > 0 && $this->turned_at->addDays($days)->isFuture()));
    }
}
