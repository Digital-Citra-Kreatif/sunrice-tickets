<?php

declare(strict_types=1);

it('changes no word of an app that only installed it', function () {
    foreach (array_keys(json_decode((string) file_get_contents(__DIR__.'/../../lang/id.json'), true)) as $text) {
        // What Sunrice Admin, SaaS and Notifications say themselves stays theirs.
        $theirs = [];
        foreach (['admin', 'saas', 'notifications'] as $package) {
            $theirs += json_decode((string) file_get_contents(__DIR__."/../../vendor/sunrice/{$package}/lang/id.json"), true);
        }
        expect(__($text, [], 'id'))->toBe($theirs[$text] ?? $text);
    }
    expect(app('router')->has('sunrice.customer.tickets.index'))->toBeFalse();
});
