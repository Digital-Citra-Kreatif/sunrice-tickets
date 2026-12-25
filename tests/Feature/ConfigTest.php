<?php

declare(strict_types=1);

use Sunrice\Tickets\TicketFiles;
use Sunrice\Tickets\TicketsServiceProvider;

it('keeps the defaults beside what the file of an app has', function () {
    config(['sunrice-tickets' => ['files' => ['disk' => 'shared']]]);
    (new TicketsServiceProvider(app()))->register();
    expect(config('sunrice-tickets.files'))->toBe(['disk' => 'shared', 'max_kilobytes' => 5120])->and(TicketFiles::limits())->not->toBeNull();
});
