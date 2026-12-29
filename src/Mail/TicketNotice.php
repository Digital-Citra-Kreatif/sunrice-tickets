<?php

declare(strict_types=1);

namespace Sunrice\Tickets\Mail;

use Closure;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Notification;
use Sunrice\Admin\Support\PanelLocale;
use Sunrice\Notifications\Definition;
use Sunrice\Notifications\Engine;
use Sunrice\Tickets\Closing;
use Sunrice\Tickets\People;
use Sunrice\Tickets\Ticket;

/** One occurrence in the worker. The registry never holds a person or a ticket.
 *
 * @internal
 */
final class TicketNotice
{
    /** @var array<string, int|null> normalized address to user id, null for the desk */
    private array $addresses = [];

    private readonly string $locale;

    /** @param list<Model|AnonymousNotifiable> $people */
    public function __construct(private readonly Occasion $occasion, private readonly Ticket $ticket, private readonly int $number, private readonly string $identity, array $people)
    {
        $this->locale = $occasion->isForStaff() ? PanelLocale::default() : $ticket->locale;
        foreach ($people as $person) {
            $address = self::address($person);
            if ($address !== '') {
                $this->addresses[$address] = $person instanceof Model ? People::id($person) : null;
            }
        }
    }

    private static function address(Model|AnonymousNotifiable $person): string
    {
        $address = $person instanceof Model ? $person->getAttribute('email') : $person->routes['mail'] ?? null;

        return is_string($address) ? strtolower($address) : '';
    }

    public static function definition(Occasion $occasion): Definition
    {
        $warning = $occasion === Occasion::Closing;

        return new Definition(
            key: $occasion->key(),
            label: static fn (): string => match ($occasion) {
                Occasion::Opened => __('Tickets · New ticket'),
                Occasion::Replied => __('Tickets · Customer reply'),
                Occasion::Assigned => __('Tickets · Assignment'),
                Occasion::Answered => __('Tickets · Staff reply'),
                Occasion::Closing => __('Tickets · Closing reminder'),
                Occasion::Resolved => __('Tickets · Resolution'),
            },
            types: ['ticket' => 'number'] + ($warning ? ['day' => 'text'] : []),
            sample: ['ticket' => 1042] + ($warning ? ['day' => '12 April 2027'] : []),
            values: static fn (self $notice): array => ['ticket' => $notice->ticket->id] + ($warning ? ['day' => Closing::day($notice->ticket, $notice->locale)] : []),
            identity: static fn (self $notice): string => $notice->identity,
            recipients: [($occasion->isForStaff() ? 'staff' : 'customer') => static fn (self $notice): array => array_keys($notice->addresses)],
            messages: ['en' => $occasion->message('en'), 'id' => $occasion->message('id')],
            system: $occasion !== Occasion::Resolved,
            locked: $warning, // Automatic closing depends on this notice.
            locale: static fn (self $notice): string => $notice->locale,
            providersOnly: true,
            deliver: self::enqueue(...),
            prepare: self::prepare(...),
            fieldLabels: ['ticket' => static fn (): string => __('Ticket number'), 'day' => static fn (): string => __('Closing date')],
            recipientLabels: ['staff' => static fn (): string => __('Support staff'), 'customer' => static fn (): string => __('Customer')],
            overlapLabel: static fn (): string => __('Several active notifications use this event. Only the first in the list that matches is sent.'),
        );
    }

    /**
     * The first matching rule wins. Copying a rule cannot double the mail.
     *
     * @param  array{messages: array<string, array<string, string>>}  $rule
     * @param  array<string, mixed>  $values
     * @param  list<string>  $addresses
     */
    private static function enqueue(self $notice, string $ruleId, array $rule, array $values, string $locale, array $addresses): void
    {
        $language = isset($rule['messages'][$locale]) ? $locale : 'en';
        $payload = [
            'occasion' => $notice->occasion->value, 'ticket' => $notice->ticket->id, 'number' => $notice->number, 'locale' => $locale,
            'legacy' => str_starts_with($notice->identity, 'legacy:'),
            'copy' => array_diff_assoc($rule['messages'][$language], $notice->occasion->message($language)),
        ];
        foreach ($addresses as $address) {
            app(Engine::class)->enqueue($notice->occasion->key(), $notice->identity, 'ticket', $address, $payload + ['person' => $notice->addresses[$address]]);
        }
    }

    /** @param array{occasion:string,ticket:int, number:int, legacy:bool, locale:string, person:?int, copy:array<string,string>} $payload */
    private static function prepare(array $payload, string $address): ?Closure
    {
        $occasion = Occasion::from($payload['occasion']);
        $ticket = app(Recipients::class)->ticket($payload['ticket']);
        if ($ticket === null || TellAbout::isOld($occasion, $ticket->id, $payload['number'], $payload['legacy'])) {
            return null;
        }
        foreach (app(Recipients::class)->of($occasion, $ticket) as $person) {
            $id = $person instanceof Model ? People::id($person) : null;
            if ($id === $payload['person'] && self::address($person) === $address) {
                $mail = new TicketMail($occasion, $ticket, $payload['number'], $payload['copy'], $payload['legacy']);
                $mail->locale($payload['locale']);

                $route = method_exists($person, 'routeNotificationFor') ? $person->routeNotificationFor('mail', $mail) : null;
                if (! is_string($route) || strtolower($route) !== $address) {
                    return null;
                }

                return static fn () => Notification::sendNow($person, $mail);
            }
        }

        return null;
    }
}
