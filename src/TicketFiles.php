<?php

declare(strict_types=1);

namespace Sunrice\Tickets;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Sunrice\Saas\Support\PrivateFiles;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * The files of tickets. Sunrice SaaS reads, draws, stores and sends them.
 *
 * @internal
 */
final class TicketFiles extends PrivateFiles
{
    /** With one message. */
    public const MOST = 5;

    protected static function diskSetting(): string
    {
        return 'sunrice-tickets.files.disk';
    }

    /**
     * How many somebody sends. It opens none of them, so it can be asked
     * before anything is counted.
     *
     * @return list<mixed>
     */
    public static function sent(mixed $files): array
    {
        $files = $files === null ? [] : array_values(is_array($files) ? $files : [$files]);
        $wrong = match (true) {
            $files === [] => null,
            ! app(TicketSettings::class)->files => __('You can\'t send files now. Send your message without them.'),
            count($files) > self::MOST => __('Send :count files at most.', ['count' => self::MOST]),
            default => null,
        };

        return $wrong === null ? $files : throw ValidationException::withMessages(['files' => $wrong]);
    }

    /**
     * What is kept of them. It is slow: take no lock yet.
     *
     * @param  list<mixed>  $files
     * @return list<array{string, string}> of each the bytes, and "jpg" or "pdf"
     */
    public static function read(array $files): array
    {
        return array_map(fn (int $at): array => self::take($files[$at], "files.{$at}", self::kilobytes()), array_keys($files));
    }

    /** @return string where it is, on the disk */
    public static function put(int $ticket, string $bytes, string $kind): string
    {
        return self::store("support/{$ticket}", $bytes, $kind);
    }

    /** Of a ticket whose texts were removed: whatever is in its folder. */
    public static function removeAll(int $ticket): void
    {
        rescue(fn () => Storage::disk(config()->string(self::diskSetting()))->deleteDirectory("support/{$ticket}"));
    }

    /** Whether it is really gone. A disk that doesn't answer says nothing by itself. */
    public static function remove(string $path): bool
    {
        self::delete($path);

        return Storage::disk(config()->string(self::diskSetting()))->missing($path);
    }

    /** To whoever may see it: the caller has found it through the ticket. */
    public static function send(Attachment $file, int $ticket): StreamedResponse
    {
        return self::respond($file->path, "ticket-{$ticket}-{$file->id}");
    }

    /**
     * What a form can take, for the page. PHP drops what is more than its own
     * limits before we see it.
     *
     * @return array{count: int, kilobytes: int, total: int|null}|null null: no new files
     */
    public static function limits(): ?array
    {
        $all = ini_parse_quantity((string) ini_get('post_max_size'));

        return app(TicketSettings::class)->files ? [
            'count' => self::MOST, 'kilobytes' => min(self::kilobytes(), (int) floor(UploadedFile::getMaxFilesize() / 1024)), 'total' => $all > 0 ? (int) floor($all / 1024) : null,
        ] : null;
    }

    private static function kilobytes(): int
    {
        return config()->integer('sunrice-tickets.files.max_kilobytes');
    }
}
