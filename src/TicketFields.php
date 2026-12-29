<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Closure;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\ValidationException;
use InvalidArgumentException;
use Sunrice\Saas\Workspaces\Workspace;

/** @internal */
final class TicketFields
{
    /** @return array<string, TicketSelect> */
    private static function registered(): array
    {
        /** @var array<string, string> $fields */
        $fields = config('sunrice-tickets.fields', []);

        $registered = [];
        foreach ($fields as $name => $class) {
            $field = app($class);
            if (! preg_match('/^[a-z][a-z0-9_]*$/D', $name) || ! $field instanceof TicketSelect) {
                throw new InvalidArgumentException('Expected a field name and a TicketSelect class.');
            }
            $registered[$name] = $field;
        }

        return $registered;
    }

    /**
     * @param  iterable<Workspace>  $workspaces
     * @return array<string, mixed>
     */
    public static function form(Model&Authenticatable $customer, iterable $workspaces): array
    {
        $fields = [];
        foreach (self::registered() as $name => $field) {
            $groups = ['account' => $field->options($customer, null, People::id($customer))];
            foreach ($workspaces as $workspace) {
                $groups[$workspace->id] = $field->options($customer, $workspace->id, $workspace->owner_id);
            }
            foreach ($groups as $group => $options) {
                $choices = [];
                foreach ($options as $value => $text) {
                    $choices[] = ['value' => (string) $value, 'label' => Unseen::clean($text)];
                }
                if ($choices !== []) {
                    $fields[$group][] = ['name' => $name, 'label' => $field->label(), 'options' => $choices];
                }
            }
        }

        return $fields === [] ? [] : ['fields' => $fields];
    }

    /** @return array<string, string>|null */
    public static function validate(Model&Authenticatable $customer, ?Workspace $workspace, mixed $input): ?array
    {
        $owner = $workspace->owner_id ?? People::id($customer);
        $values = [];
        foreach (self::registered() as $name => $field) {
            $key = is_array($input) ? ($input[$name] ?? null) : $input;
            if ($key === null || $key === '') {
                continue;
            }
            if (! is_array($input) || (! is_string($key) && ! is_int($key)) ||
                ! isset($field->options($customer, $workspace?->id, $owner)[$key])) {
                throw ValidationException::withMessages(["fields.{$name}" => __('This option is no longer available.')]);
            }
            $values[$name] = (string) $key;
        }

        return $values === [] ? null : $values;
    }

    /**
     * @param  Closure(TicketSelect, ?int, int, string): ?string  $resolve
     * @return array<string, mixed>
     */
    public static function details(Ticket $ticket, Closure $resolve): array
    {
        if (! $ticket->fields || $ticket->isRemoved()) {
            return [];
        }
        $details = [];
        foreach (self::registered() as $name => $field) {
            if (isset($ticket->fields[$name])) {
                $text = $resolve($field, $ticket->workspace_id, $ticket->owner_id ?? $ticket->opener_id, $ticket->fields[$name]);
                if ($text !== null) {
                    $details[] = ['label' => $field->label(), 'text' => Unseen::clean($text)];
                }
            }
        }

        return $details === [] ? [] : ['details' => $details];
    }
}
