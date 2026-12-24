<?php

declare(strict_types=1);

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Testing\TestResponse;
use Sunrice\Tickets\Attachment;
use Sunrice\Tickets\Conversation;
use Sunrice\Tickets\Message;
use Sunrice\Tickets\Ticket;
use Sunrice\Tickets\TicketFiles;

/** What may come in, what is kept of it, and how it leaves again. Who sees one: Walk and MatrixTest. */
beforeEach(function () {
    [$this->olga, $this->ana] = [user('Olga'), user('Ana')];
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    $this->row = admit($this->ana, $this->bakery);
    $this->ticket = ticket($this->ana, $this->bakery);
    $this->url = "/app/tickets/{$this->ticket->id}";
    $this->reply = fn (array $files, array $form = []): TestResponse => customer($this->ana)->from($this->url)->post("{$this->url}/reply", ['body' => 'Look at this.', 'files' => $files, ...$form]);
    $this->stored = fn (): array => Storage::disk('local')->allFiles();
    /** Nothing of the message is there: no text, no row and nothing on the disk. */
    $this->assertNothing = fn () => expect([Message::query()->count(), Attachment::query()->count(), ($this->stored)()])->toBe([1, 0, []]);
});

describe('what comes in', function () {
    it('is drawn again when it is a picture, and is known by no name', function () {
        $hidden = 'secret-place';
        $photo = (string) picture()->get();
        $jpeg = (string) UploadedFile::fake()->image('a.jpg', 8, 8)->get();
        $jpeg = substr($jpeg, 0, 2)."\xFF\xFE".pack('n', strlen($hidden) + 2).$hidden.substr($jpeg, 2); // A comment, where a phone says more than somebody knows.
        expect($jpeg)->toContain($hidden)->and($photo)->not->toBe('');
        ($this->reply)([UploadedFile::fake()->createWithContent('secret-name.php.jpg', $jpeg), pdf('secret-letter.pdf')])->assertSessionHasNoErrors();

        [$picture, $letter] = Attachment::query()->orderBy('id')->get()->all();
        expect([$picture->kind, $letter->kind])->toBe(['jpg', 'pdf'])
            ->and(Storage::disk('local')->get($picture->path))->not->toContain($hidden)->toStartWith("\xFF\xD8")
            ->and($picture->bytes)->toBe(Storage::disk('local')->size($picture->path))
            ->and($picture->path)->toMatch("~^support/{$this->ticket->id}/\w{40}\.jpg$~")
            ->and(json_encode([Attachment::query()->get(), ($this->stored)()]))->not->toContain('secret-');
    });

    it('is a picture or a PDF by what is in it, and with one that is wrong nothing is sent', function (Closure $wrong, string $why) {
        ($this->reply)([picture(), $wrong()])->assertSessionHasErrors(['files.1' => $why]);
        ($this->assertNothing)();
        customer($this->ana)->post('/app/tickets', ['workspace_id' => null, 'subject' => 'x', 'body' => 'x', 'files' => [$wrong()]])->assertSessionHasErrors('files.0');
        expect(Ticket::query()->count())->toBe(1);
    })->with(function () {
        $as = fn (string $name, string $content) => fn () => UploadedFile::fake()->createWithContent($name, $content);
        $kind = 'Send a picture (JPG, PNG or WebP) or a PDF.';
        $broken = 'This picture can\'t be read, or it is too large. Send a screenshot, or a PDF.';

        return [
            'a page' => [$as('photo.jpg', '<html><script>alert(1)</script></html>'), $kind],
            'a drawing with a script' => [$as('photo.png', '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'), $kind],
            'a program' => [$as('letter.pdf', '<?php echo 1;'), $kind],
            'nothing' => [$as('photo.jpg', ''), $kind],
            'half a picture' => [$as('photo.png', substr((string) UploadedFile::fake()->image('a.png', 8, 8)->get(), 0, 30)), $broken],
            'a small file with a huge picture' => [$as('photo.png', "\x89PNG\r\n\x1a\n".pack('N', 13).'IHDR'.pack('NN', 30_000, 30_000)."\x08\x02\0\0\0".pack('N', crc32('IHDR'.pack('NN', 30_000, 30_000)."\x08\x02\0\0\0")).pack('N', 0).'IEND'.pack('N', crc32('IEND'))), $broken],
            'one that is too large' => [fn () => UploadedFile::fake()->create('letter.pdf', 5121, 'application/pdf'), 'This file is too large. It can have 5 MB at most.'],
        ];
    });

    it('is a list of files, whatever else is sent', function () {
        customer($this->ana)->post("{$this->url}/reply", ['body' => 'x', 'files' => 'photo.jpg'])->assertSessionHasNoErrors(); // A text is no file, as in a form without them.
        expect(Attachment::query()->count())->toBe(0);
        ($this->reply)([[picture()]])->assertSessionHasErrors('files.0');
        ($this->reply)([], ['files' => picture()])->assertSessionHasNoErrors();
        expect(Attachment::query()->count())->toBe(1);
    });

    it('comes with a message, and only with one that is right', function () {
        ($this->reply)([picture()], ['body' => ' '])->assertSessionHasErrors('body');
        ($this->assertNothing)();
        for ($i = 0; $i < 3; $i++) {
            ($this->reply)([picture()], ['body' => ' ']);
        }
        ($this->reply)(array_fill(0, 5, picture()))->assertSessionHasNoErrors(); // Those didn't count.
        ($this->reply)(array_fill(0, 5, picture()))->assertSessionHasNoErrors();
    });

    it('is five with a message, from customers and staff', function () {
        ($this->reply)(array_fill(0, 6, picture()))->assertSessionHasErrors(['files' => 'Send 5 files at most.']);
        desk(staff('Rina', 'tickets.view', 'tickets.answer'))->post("/admin/tickets/{$this->ticket->id}/answer", ['body' => 'x', 'seen' => $this->ticket->messages()->max('id'), 'files' => array_fill(0, 6, picture())])->assertSessionHasErrors('files');
        ($this->assertNothing)();
    });

    it('is ten in an hour of a customer, over all their tickets, and more is not opened', function () {
        ($this->reply)(array_fill(0, 5, picture()))->assertSessionHasNoErrors();
        customer($this->ana)->post('/app/tickets', ['workspace_id' => null, 'subject' => 'x', 'body' => 'x', 'files' => array_fill(0, 4, picture())])->assertSessionHasNoErrors();
        $refusal = ['files' => 'You can send 10 files an hour. Try again later, or send your message without them.'];
        ($this->reply)([UploadedFile::fake()->createWithContent('x.jpg', 'x'), picture()])->assertSessionHasErrors($refusal);
        ($this->reply)([picture()])->assertSessionHasNoErrors(); // There was room for one: those two didn't count.
        ($this->reply)([picture()])->assertSessionHasErrors($refusal);
        ($this->reply)([])->assertSessionHasNoErrors();
        $this->travel(61)->minutes();
        ($this->reply)([picture()])->assertSessionHasNoErrors();
        expect(Attachment::query()->count())->toBe(11)->and(($this->stored)())->toHaveCount(11);
    });

    it('is refused while files are off, and those that are there stay', function () {
        ($this->reply)([picture()]);
        settings(['files' => false]);
        ($this->reply)([picture()])->assertSessionHasErrors(['files' => 'You can\'t send files now. Send your message without them.']);
        ($this->reply)([])->assertSessionHasNoErrors();
        $props = props(customer($this->ana)->get($this->url));
        expect([$props['limits']['files'], count($props['messages'][1]['files']), Attachment::query()->count()])->toBe([null, 1, 1]);
        customer($this->ana)->get("{$this->url}/files/{$props['messages'][1]['files'][0]['id']}")->assertOk();
    });
});

describe('when the message fails', function () {
    it('leaves no file behind', function (Closure $fails) {
        $fails->call($this);
        expect(Attachment::query()->count())->toBe(0)->and(($this->stored)())->toBe([]);
    })->with([
        'a ticket that was closed too long ago' => [function () {
            customer($this->ana)->post("{$this->url}/close");
            $this->travel(20)->days();
            ($this->reply)([picture()])->assertSessionHasErrors('body');
        }],
        'somebody who was removed meanwhile' => [function () {
            workspaces()->remove($this->olga, $this->bakery, $this->row->id);
            expect(fn () => app(Conversation::class)->reply($this->ana, $this->ticket, 'x', [picture()]))->toThrow(Exception::class);
        }],
        'an answer from an old page' => [function () {
            desk(staff('Rina', 'tickets.view', 'tickets.answer'))->post("/admin/tickets/{$this->ticket->id}/answer", ['body' => 'x', 'seen' => 0, 'files' => [picture()]])->assertSessionHasErrors('seen');
        }],
        'a database that stops after the first file' => [function () {
            $stored = 0;
            Attachment::creating(function () use (&$stored): void {
                $stored = count(($this->stored)());
                $stored < 2 || throw new RuntimeException('Gone.');
            });
            expect(fn () => app(Conversation::class)->reply($this->ana, $this->ticket, 'x', [picture(), picture()]))->toThrow(RuntimeException::class, 'Gone.')
                ->and($stored)->toBe(2)->and(Message::query()->count())->toBe(1);
            Attachment::flushEventListeners();
        }],
        'a public disk' => [function () {
            config(['sunrice-tickets.files.disk' => 'public', 'filesystems.disks.public.visibility' => 'public']);
            expect(fn () => app(Conversation::class)->reply($this->ana, $this->ticket, 'x', [picture()]))->toThrow(LogicException::class)
                ->and(Message::query()->count())->toBe(1);
        }],
    ]);
});

describe('how one leaves', function () {
    beforeEach(function () {
        ($this->reply)([picture(), pdf()]);
        [$this->picture, $this->pdf] = Attachment::query()->orderBy('id')->get()->all();
    });

    it('is as something no browser runs or keeps, a PDF only as a download', function () {
        foreach ([fn () => customer($this->ana)->get("{$this->url}/files/{$this->picture->id}"), fn () => desk(staff('Rina', 'tickets.view'))->get("/admin/tickets/{$this->ticket->id}/files/{$this->picture->id}")] as $ask) {
            $response = $ask()->assertOk();
            expect($response->headers->get('Content-Type'))->toBe('image/jpeg')
                ->and($response->headers->get('Content-Disposition'))->toBe("inline; filename=ticket-{$this->ticket->id}-{$this->picture->id}.jpg")
                ->and($response->headers->get('X-Content-Type-Options'))->toBe('nosniff')
                ->and($response->headers->get('Content-Security-Policy'))->toContain('sandbox')
                ->and($response->headers->get('Cache-Control'))->toContain('no-store')
                ->and($response->streamedContent())->toBe(Storage::disk('local')->get($this->picture->path));
        }
        expect(customer($this->ana)->get("{$this->url}/files/{$this->pdf->id}")->headers->get('Content-Disposition'))->toStartWith('attachment;');
    });

    it('is asked every time: a file goes with the ticket', function (Closure $end, bool $olgas) {
        $see = fn ($person): int => customer($person)->get("{$this->url}/files/{$this->picture->id}")->getStatusCode();
        expect([$see($this->ana), $see($this->olga)])->toBe([200, 200]);
        $end->call($this);
        expect([$see($this->ana), $see($this->olga)])->toBe([404, $olgas ? 200 : 404]);
    })->with([
        'the opener is removed' => [fn () => workspaces()->remove($this->olga, $this->bakery, $this->row->id), true],
        'the workspace is gone' => [fn () => workspaces()->delete($this->olga, $this->bakery), false],
        'the workspace is of somebody else, and the opener left' => [function () {
            transfer($this->bakery, admit(user('Tom'), $this->bakery));
            workspaces()->leave($this->ana, $this->bakery->fresh());
        }, false],
        'tickets are off' => [fn () => settings(['tickets' => false]), false],
    ]);

    it('is for staff with the permission of now', function () {
        $rina = staff('Rina', 'tickets.view');
        $url = "/admin/tickets/{$this->ticket->id}/files/{$this->picture->id}";
        desk($rina)->get($url)->assertOk();
        $rina->revokePermissionTo('tickets.view');
        desk($rina->fresh())->get($url)->assertForbidden();
    });

    it('is only at the address of its own ticket, for staff too', function () {
        $other = ticket(user('Ben'));
        desk(staff('Rina', 'tickets.view'))->get("/admin/tickets/{$other->id}/files/{$this->picture->id}")->assertNotFound();
    });

    it('is not there when the disk has lost it, or it was removed', function () {
        Storage::disk('local')->delete($this->picture->path);
        customer($this->ana)->get("{$this->url}/files/{$this->picture->id}")->assertNotFound();
        DB::table('support_messages')->update(['body' => null]);
        customer($this->ana)->get("{$this->url}/files/{$this->pdf->id}")->assertNotFound();
        desk(staff('Rina', 'tickets.view'))->get("/admin/tickets/{$this->ticket->id}/files/{$this->pdf->id}")->assertNotFound();
    });
});

it('tells the page what the server really takes', function () {
    expect(TicketFiles::limits())->toMatchArray(['count' => 5])
        ->and(TicketFiles::limits()['kilobytes'])->toBeLessThanOrEqual(5120)->toBeLessThanOrEqual((int) (UploadedFile::getMaxFilesize() / 1024));
    config(['sunrice-tickets.files.max_kilobytes' => 100]);
    expect(TicketFiles::limits()['kilobytes'])->toBe(100);
});
