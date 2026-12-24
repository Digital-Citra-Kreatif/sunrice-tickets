<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Closure;
use Sunrice\Admin\Resources\Forms\Form;
use Sunrice\Admin\Resources\Forms\NumberInput;
use Sunrice\Admin\Resources\Forms\Textarea;
use Sunrice\Admin\Resources\Forms\Toggle;
use Sunrice\Admin\Settings\Settings;
use Sunrice\Tickets\Staff\StaffTickets;

/**
 * What staff decide about tickets: Settings → Tickets.
 *
 * @internal
 */
final class TicketSettings extends Settings
{
    /** So much of it fits in a ticket. */
    private const CATEGORY = 100;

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

    public static function label(): string
    {
        return 'Tickets';
    }

    public static function form(Form $form): Form
    {
        return $form->schema([
            Toggle::make('tickets')->label('Customers can open tickets')->help(self::open(...)),
            Textarea::make('categories')->label('Categories')->rows(5)->rules([self::check(...)])->help('One per line. Without any, the form doesn\'t ask.'),
            Textarea::make('intro')->label('Text above the form')->rows(3)->maxLength(500)->help('For example when you answer. Plain text.'),
            NumberInput::make('reopenDays')->label('Days to reopen')->integer()->min(0)->max(90)->required()->help('So long after it was closed, a reply of the customer opens a ticket again. 0: never.'),
        ]);
    }

    /** What turning it off means now. */
    private static function open(): string
    {
        $count = Tickets::areOn() ? app(StaffTickets::class)->running() : 0;

        return $count === 0 ? __('Off: nobody finds the pages, and all tickets are kept.') : __('Off: nobody finds the pages, and all tickets are kept. Not closed yet: :count.', ['count' => $count]);
    }

    /** @param  Closure(string): mixed  $fail */
    private static function check(string $field, mixed $typed, Closure $fail): void
    {
        foreach (is_string($typed) ? explode("\n", $typed) : [] as $name) {
            mb_strlen(trim($name)) <= self::CATEGORY || $fail(__('A category can have :max characters at most.', ['max' => self::CATEGORY]));
        }
    }

    /** @return list<string> */
    public function categories(): array
    {
        return array_values(array_unique(array_filter(array_map(trim(...), explode("\n", $this->categories)), fn (string $name): bool => $name !== '')));
    }
}
