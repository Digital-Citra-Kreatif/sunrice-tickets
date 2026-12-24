<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Session;
use Sunrice\Tickets\CustomerTickets;
use Sunrice\Tickets\Http\CustomerTicketsController;
use Sunrice\Tickets\TicketsCustomerPlugin;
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
    $files = Finder::create()->files()->in(__DIR__.'/../../src')->contains($pattern);

    return collect($files)->map(fn (SplFileInfo $file): string => $file->getFilename())->sort()->values()->all();
}

arch('what is of staff is used by nothing of customers')
    ->expect('Sunrice\Tickets\Staff')
    ->not->toBeUsedIn([CustomerTickets::class, CustomerTicketsController::class, TicketsCustomerPlugin::class]);

it('looks for tickets in one place for customers, and in one for staff', function () {
    expect(filesWith('/(Ticket|Message)::(?!class|query\b)\w+\(|(Ticket|Message)::query\(|support_(tickets|messages|files)|messages\(\)->(?!forceCreate|max\()/'))
        ->toBe([
            'Attachment.php', 'Closing.php', 'Conversation.php', 'CustomerTickets.php', 'Message.php', 'Recipients.php', 'StaffTickets.php',
            'StaffTicketsController.php', 'TellAbout.php', 'Ticket.php', 'TicketMail.php', 'TicketsServiceProvider.php',
        ]); // Four of them have the name of a table. The mails find one by its id, and ask Recipients who may have it.
});

it('writes tickets and messages in one place', function () {
    expect(filesWith('/new Ticket\b|new Message\b|forceCreate|forceFill|->save\(|->update\(|->delete\(/'))->toBe(['Conversation.php', 'Ticket.php']);
});

it('uses the models of plans and invoices in one helper of the tests', function () {
    $files = Finder::create()->files()->in(__DIR__.'/..')->contains('/^use Sunrice\\\\Saas\\\\(Billing|Limits|Plans)\\\\/m');
    expect(array_values(array_map(fn (SplFileInfo $file): string => $file->getFilename(), iterator_to_array($files))))->toBe(['Sales.php']);
});
