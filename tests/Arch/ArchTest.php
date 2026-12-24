<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Session;
use Sunrice\Tickets\CustomerTickets;
use Symfony\Component\Finder\Finder;

arch('every file declares strict types')
    ->expect('Sunrice\Tickets')
    ->toUseStrictTypes();

arch('no debugging left behind')
    ->expect(['dd', 'dump', 'ray', 'var_dump'])
    ->not->toBeUsed();

arch('the rule is read from the database every time, and never from the Gate, where super admins may do everything')
    ->expect(CustomerTickets::class)
    ->not->toUse([Cache::class, Session::class, Gate::class, 'cache', 'session']);

/** @return list<string> the files in src/ where this is */
function filesWith(string $pattern): array
{
    $files = Finder::create()->files()->in(__DIR__.'/../../src')->contains($pattern)->sortByName();

    return array_values(array_map(fn (SplFileInfo $file): string => $file->getFilename(), iterator_to_array($files)));
}

it('looks for tickets and messages of customers in one place', function () {
    expect(filesWith('/(Ticket|Message)::(?!class|query\b)\w+\(|(Ticket|Message)::query\(|support_(tickets|messages|files)|messages\(\)->(?!forceCreate)/'))
        ->toBe(['CustomerTickets.php', 'Message.php', 'Ticket.php', 'TicketsServiceProvider.php']); // The last three have the name of a table.
});

it('writes tickets and messages in one place', function () {
    expect(filesWith('/new Ticket\b|new Message\b|forceCreate|forceFill|->save\(|->update\(|->delete\(/'))->toBe(['Conversation.php', 'Ticket.php']);
});
