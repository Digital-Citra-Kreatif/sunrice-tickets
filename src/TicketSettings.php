<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Closure;
use Sunrice\Admin\Resources\Forms\Form;
use Sunrice\Admin\Resources\Forms\NumberInput;
use Sunrice\Admin\Resources\Forms\Textarea;
use Sunrice\Admin\Resources\Forms\TextInput;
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

    /** After the last answer. A customer is told two days before. */
    public int $closeDays = 7;

    /** How long a closed ticket opens again when the customer replies. 0: never. */
    public int $reopenDays = 14;

    /** Off: no new ones. */
    public bool $files = true;

    /** Where the mail about a ticket of nobody goes. Without one the dashboard still says it. */
    public string $address = '';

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
            Toggle::make('files')->label('Files in tickets')->help('Pictures and PDFs, from customers and from staff. Off: no new ones, and those that are there stay.'),
            TextInput::make('address')->label('Email for new tickets')->email()->maxLength(255)->help('Gets a mail about each new ticket, and about replies in one that nobody handles.'),
            NumberInput::make('closeDays')->label('Days until a ticket closes')->integer()->min(3)->max(90)->required()->help('So long after your last answer, when the customer doesn\'t reply. They get a mail two days before.'),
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
