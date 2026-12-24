<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

/**
 * Characters that nobody sees, in what somebody typed.
 *
 * @internal
 */
final class Unseen
{
    /** Control characters except the end of a line and a tab, those that turn the text around, and those of notes between lines. */
    private const HARMFUL = '~(?![\n\t])\p{Cc}|[\x{202A}-\x{202E}\x{2066}-\x{2069}\x{FFF9}-\x{FFFB}]~u';

    /** All of them, spaces too. Most have a use between others: in an emoji, in the flag of Scotland, in Arabic. */
    private const ALL = '~^[\s\p{Z}\p{Cc}\p{Cf}\x{034F}\x{115F}\x{1160}\x{17B4}\x{17B5}\x{180B}-\x{180F}\x{2800}\x{3164}\x{FE00}-\x{FE0F}\x{FFA0}\x{E0100}-\x{E01EF}]*$~Du';

    /** Without what turns it into something else. */
    public static function clean(string $text): string
    {
        return (string) preg_replace(self::HARMFUL, '', $text);
    }

    public static function isAll(string $text): bool
    {
        return preg_match(self::ALL, $text) === 1;
    }
}
