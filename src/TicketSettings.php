<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Sunrice\Admin\Resources\Forms\Form;
use Sunrice\Admin\Settings\Settings;

/**
 * What staff decide about tickets. It has no page yet, so nobody can turn
 * them on.
 *
 * @internal
 */
final class TicketSettings extends Settings
{
    /** Off: no pages and no mails. The tickets stay. */
    public bool $tickets = false;

    /** One per line. Without any, the form doesn't ask. */
    public string $categories = '';

    /** How long a closed ticket opens again when the customer replies. 0: never. */
    public int $reopenDays = 14;

    /** Above the form, as plain text. */
    public string $intro = '';

    public static function key(): string
    {
        return 'tickets';
    }

    public static function form(Form $form): Form
    {
        return $form;
    }

    /** @return list<string> */
    public function categories(): array
    {
        return array_values(array_unique(array_filter(array_map(trim(...), explode("\n", $this->categories)), fn (string $name): bool => $name !== '')));
    }
}
