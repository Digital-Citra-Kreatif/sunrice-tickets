<?php

declare(strict_types=1);

use Symfony\Component\Finder\Finder;

/** @return list<string> every text a page or an error of the package says */
function saidTexts(): array
{
    $text = "'((?:[^'\\\\]|\\\\.)*)'";
    $said = [];
    foreach (Finder::create()->files()->in([__DIR__.'/../../src', __DIR__.'/../../resources'])->name(['*.php', '*.ts', '*.tsx']) as $file) {
        $code = $file->getContents();
        preg_match_all("/(?:(?:\b__|\bt)\(|->(?:label|help|title|short)\(|Permission::make\([^,]+, ){$text}/", $code, $matches);
        preg_match_all("/->manage\({$text}/", $code, $did);
        $said = [...$said, ...array_map(stripslashes(...), $matches[1]), ...array_map(fn (string $verb): string => "activity: {$verb}", $did[1])];
    }

    return array_values(array_unique($said));
}

/** @return array<string, string> */
function indonesian(string $directory): array
{
    return json_decode((string) file_get_contents("{$directory}/lang/id.json"), true, flags: JSON_THROW_ON_ERROR);
}

/** Two that Laravel's own mail says around ours. It has no Indonesian, and neither has a package below this one. */
const LARAVELS = ["If you're having trouble clicking the \":actionText\" button, copy and paste the URL below\ninto your web browser:", 'All rights reserved.'];

beforeEach(function () {
    $this->ours = indonesian(__DIR__.'/../..');
    $this->theirs = [...indonesian(__DIR__.'/../../vendor/sunrice/admin'), ...indonesian(__DIR__.'/../../vendor/sunrice/saas')];
});

it('says everything in Indonesian too, with the same values in it', function () {
    $all = [...$this->theirs, ...$this->ours];
    expect(count(saidTexts()))->toBeGreaterThan(40)
        ->and(array_values(array_filter(saidTexts(), fn (string $text): bool => ! isset($all[$text]))))->toBe([])
        ->and(array_values(array_diff(array_keys($this->ours), saidTexts(), LARAVELS)))->toBe([]);

    $values = function (string $text): array {
        preg_match_all('/:[a-zA-Z]+/', $text, $names);
        sort($names[0]);

        return $names[0];
    };
    foreach ($this->ours as $english => $text) {
        expect($values($text))->toBe($values($english), $english);
    }
});

it('gives no text of the panels another meaning: all packages share one list of words', function () {
    expect(array_keys(array_diff_assoc(array_diff_key(array_intersect_key($this->ours, $this->theirs), array_flip(LARAVELS)), $this->theirs)))->toBe([]);
});
