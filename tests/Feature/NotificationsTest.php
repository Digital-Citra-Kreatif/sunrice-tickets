<?php

declare(strict_types=1);

use Illuminate\Notifications\ChannelManager;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Sunrice\Admin\Panels;
use Sunrice\Notifications\Context;
use Sunrice\Notifications\Deliver;
use Sunrice\Notifications\Engine;
use Sunrice\Notifications\NotificationsPlugin;
use Sunrice\Notifications\Registry;
use Sunrice\Notifications\Store;
use Sunrice\Tickets\Conversation;
use Sunrice\Tickets\Mail\Occasion;
use Sunrice\Tickets\Mail\TellAbout;
use Sunrice\Tickets\Mail\TicketMail;
use Sunrice\Tickets\Tickets;
use Symfony\Component\HttpKernel\Exception\HttpException;

beforeEach(function () {
    settings(['address' => 'desk@example.com']);
    $this->ana = user('Ana');
    $this->store = app(Store::class);
    $this->history = fn () => $this->store->table('sn_deliveries');
    $this->url = '/admin/email-notifications';
    $this->key = 'system:tickets.staff.opened';
});

it('shares one editor, with only safe samples, restricted routing and a separate permission for history', function () {
    $panel = Panels::default();
    expect($panel->getPlugin('notifications'))->toBeInstanceOf(NotificationsPlugin::class);
    $limited = staff('Vera', 'tickets.view', 'tickets.answer');
    $editor = staff('Editor', 'notifications.manage');
    $manager = staff('Manager', 'notifications.manage', 'notifications.route', 'notifications.history');
    ticket($this->ana, subject: 'PRIVATE-SUBJECT', body: 'PRIVATE-BODY', files: [pdf('PRIVATE.pdf')]);
    desk($limited)->get($this->url)->assertForbidden();
    $page = props(desk($editor)->get($this->url));
    $events = array_filter($page['events'], fn (string $key): bool => str_starts_with($key, 'tickets.'), ARRAY_FILTER_USE_KEY);
    expect($page['history'])->toBe([])->and($events)->toHaveCount(6);
    foreach ($events as $key => $event) {
        expect($event['providersOnly'])->toBeTrue()
            ->and($event['recipients'])->toBe([str_starts_with($key, 'tickets.staff.') ? 'staff' : 'customer'])
            ->and($event['attachments'])->toBe([])
            ->and(array_keys($event['sample']))->toBe($key === 'tickets.customer.closing' ? ['ticket', 'day'] : ['ticket']);
    }
    $rule = $page['rules'][$this->key];
    $preview = desk($editor)->postJson($this->url, ['action' => 'preview', 'rule' => $rule, 'locale' => 'id'])->assertOk();
    expect($preview->json('title'))->toContain('1042');
    $page = props(desk($manager)->get($this->url));
    expect($page['history'])->toHaveCount(1)
        ->and(json_encode([$page['events'], $page['rules'], $page['history'], $preview->json()]))->not->toContain('PRIVATE', 'desk@example.com', 'ana@example.com', 'payload');
    foreach (['addresses' => ['other@example.com'], 'roles' => ['staff'], 'files' => ['pdf']] as $key => $value) {
        desk($manager)->postJson($this->url, ['key' => $this->key, 'action' => 'save', 'rule' => [...$rule, $key => $value]])->assertUnprocessable();
    }
    desk($editor)->postJson($this->url, ['action' => 'test', 'rule' => $rule])->assertForbidden();
    desk($manager)->postJson($this->url, ['action' => 'retry', 'key' => $page['history'][0]->id])->assertForbidden();
});

it('names the events, recipients and values in the language of the panel, and keeps the name of a saved rule', function () {
    $rule = [...$this->store->rules()[$this->key], 'name' => 'Our own name'];
    $this->store->save(null, $rule);
    $events = app(Registry::class);
    app()->setLocale('en');
    $english = $events->get('tickets.customer.closing')->editor();
    expect($english['label'])->toBe('Tickets · Closing reminder')
        ->and($english['labels'])->toBe(['fields' => ['ticket' => 'Ticket number', 'day' => 'Closing date'], 'recipients' => ['customer' => 'Customer'], 'attachments' => []])
        ->and($english['overlap'])->toContain('Only the first in the list that matches is sent.');
    app()->setLocale('id');
    $indonesian = $events->get('tickets.staff.opened')->editor();
    expect($indonesian['label'])->toBe('Tiket · Tiket baru')
        ->and($indonesian['labels'])->toBe(['fields' => ['ticket' => 'Nomor tiket'], 'recipients' => ['staff' => 'Admin tiket'], 'attachments' => []])
        ->and($indonesian['overlap'])->toContain('Hanya satu yang dikirim')
        ->and(array_column($this->store->rules(), 'name'))->toContain('Our own name', 'Tiket · Tiket baru');
});

it('sends the first of several matching rules, as the editor says', function () {
    $rule = $this->store->rules()[$this->key];
    foreach (['One', 'Two'] as $subject) {
        $this->store->save(null, array_replace_recursive($rule, ['messages' => ['en' => ['subject' => $subject]]]));
    }
    $this->store->save($this->key, [...$rule, 'enabled' => false]);
    $first = collect($this->store->rules())->first(fn (array $rule): bool => $rule['event'] === 'tickets.staff.opened' && $rule['enabled']);
    ticket($this->ana);
    Notification::assertSentOnDemandTimes(TicketMail::class, 1);
    Notification::assertSentOnDemand(TicketMail::class, fn (TicketMail $mail): bool => $mail->toMail()->subject === $first['messages']['en']['subject']);
});

it('uses edited copy on the array transport once, retaining the trusted link and no attachments', function () {
    app()->forgetInstance(ChannelManager::class);
    Notification::clearResolvedInstances();
    $rule = $this->store->rules()[$this->key];
    $rule['messages']['en'] = [
        'subject' => 'Help #{ticket}', 'heading' => 'New request', 'preheader' => 'Check the desk',
        'body' => '<p><strong>Review</strong> #{ticket}</p><script>private()</script><a href="https://wrong.invalid">Read</a>',
    ];
    $this->store->save($this->key, $rule);
    $this->store->save(null, $rule);
    Queue::fake([TellAbout::class]);
    $ticket = ticket($this->ana, subject: 'SECRET', files: [pdf()]);
    $job = Queue::pushed(TellAbout::class)->sole();
    $job->handle();
    unserialize(serialize($job))->handle();
    $mail = Mail::mailer('array')->getSymfonyTransport()->messages()->sole()->getOriginalMessage();
    expect($mail->getSubject())->toBe("Help #{$ticket->id}")
        ->and($mail->getHtmlBody())->toContain('Review', 'New request', 'Check the desk', "/admin/tickets/{$ticket->id}")->not->toContain('SECRET', 'wrong.invalid', 'private()')
        ->and($mail->getAttachments())->toBe([])
        ->and(($this->history)()->sole()->status)->toBe('sent');
});

it('honors disabled rules and sends nothing for rolled back writes', function () {
    DB::beginTransaction();
    ticket($this->ana);
    expect(($this->history)()->count())->toBe(0);
    DB::rollBack();
    $rule = $this->store->rules()[$this->key];
    $this->store->save($this->key, [...$rule, 'enabled' => false]);
    DB::transaction(fn () => ticket($this->ana));
    expect(($this->history)()->count())->toBe(0);
    Notification::assertNothingSent();
});

it('requires an explicit resolution rule and sends it only once on actual closing', function () {
    $event = app(Registry::class)->get('tickets.customer.resolved');
    $this->store->save(null, [...$event->defaults(), 'enabled' => true]);
    $ticket = ticket($this->ana);
    $seen = $ticket->messages()->max('id');
    app(Conversation::class)->finish($ticket, $seen);
    app(Conversation::class)->finish($ticket, $seen);
    Notification::assertSentToTimes($this->ana, TicketMail::class, 1);
    expect(($this->history)()->where('event', $event->key)->sole()->status)->toBe('sent');
});

it('sends once when a pending delivery and its retry both run', function () {
    Queue::fake([Deliver::class]);
    ticket($this->ana);
    $id = ($this->history)()->sole()->id;
    app(Engine::class)->retry($id);
    Queue::assertPushed(Deliver::class, 2);
    foreach (Queue::pushed(Deliver::class) as $job) {
        app()->call([$job, 'handle']);
    }
    Notification::assertSentOnDemandTimes(TicketMail::class, 1);
    expect(($this->history)()->sole())->toMatchObject(['status' => 'sent', 'payload' => null]);
});

it('checks the customer again on retry and never sends an old address', function () {
    Queue::fake([Deliver::class]);
    $ticket = ticket($this->ana);
    answer($ticket);
    $row = ($this->history)()->where('event', 'tickets.customer.answered')->sole();
    expect($row->status)->toBe('pending')->and($row->payload)->not->toContain('ana@example.com');
    $this->ana->forceFill(['email' => 'changed@example.com'])->save();
    $operator = staff('Operator', 'notifications.manage', 'notifications.history', 'notifications.retry');
    desk($operator)->postJson($this->url, ['action' => 'retry', 'key' => $row->id])->assertNoContent();
    foreach (Queue::pushed(Deliver::class) as $job) {
        app()->call([$job, 'handle']);
    }
    expect(($this->history)()->where('id', $row->id)->sole())->toMatchObject(['status' => 'skipped', 'payload' => null]);
    Notification::assertNotSentTo($this->ana, TicketMail::class);
    desk($operator)->postJson($this->url, ['action' => 'retry', 'key' => $row->id])->assertConflict();
});

it('isolates the same job and delivery history across tenants', function () {
    $context = new class extends Context
    {
        public string $current = 'one';

        public function tenant(): string
        {
            return $this->current;
        }
    };
    app()->instance(Context::class, $context);
    Queue::fake([TellAbout::class]);
    ticket($this->ana);
    $job = Queue::pushed(TellAbout::class)->sole();
    $job->handle();
    $id = app(Store::class)->table('sn_deliveries')->sole()->id;
    $context->current = 'two';
    expect(app(Store::class)->table('sn_deliveries')->count())->toBe(0);
    expect(fn () => $job->handle())->toThrow(RuntimeException::class);
    expect(fn () => app(Engine::class)->retry($id))->toThrow(HttpException::class);
});

it('checks staff permission after assignment while delivery waits', function () {
    $assignee = staff('Sarah', 'tickets.view', 'tickets.answer');
    $ticket = ticket($this->ana);
    Queue::fake([Deliver::class]);
    app(Conversation::class)->arrange(colleague(), $ticket, ['assignee_id' => $assignee->id]);
    $assignee->revokePermissionTo('tickets.answer');
    app()->call([Queue::pushed(Deliver::class)->sole(), 'handle']);
    expect(($this->history)()->where('event', 'tickets.staff.assigned')->sole()->status)->toBe('skipped');
    Notification::assertNotSentTo($assignee, TicketMail::class);
});

function legacyJob(TellAbout $job, int $number = 1): TellAbout
{
    $values = $job->__serialize();
    unset($values["\0".TellAbout::class."\0tenant"], $values["\0".TellAbout::class."\0identity"]);
    $values['number'] = $number;
    $old = (new ReflectionClass(TellAbout::class))->newInstanceWithoutConstructor();
    $old->__unserialize($values);

    return $old;
}

it('keeps a queued legacy job and a legacy mail readable', function () {
    Queue::fake([TellAbout::class]);
    $ticket = ticket($this->ana);
    $job = Queue::pushed(TellAbout::class)->sole();
    legacyJob($job)->handle();
    expect(($this->history)()->sole()->status)->toBe('sent');
    $mail = new TicketMail(Occasion::Opened, $ticket, $job->number);
    expect(unserialize(serialize($mail))->toMail()->subject)->toBe("New ticket #{$ticket->id}");
});

it('keeps a later answer when the customer commit callback runs last', function () {
    $ticket = ticket($this->ana);
    Queue::fake([TellAbout::class]);
    answer($ticket);
    DB::transaction(function () use ($ticket) {
        // Stage a staff answer first in the list of callbacks after the lock is released.
        DB::transaction(fn () => DB::afterCommit(fn () => answer($ticket)));
        app(Conversation::class)->close($this->ana, $ticket);
    });
    foreach (Queue::pushed(TellAbout::class) as $job) {
        $job->handle();
    }
    Notification::assertSentToTimes($this->ana, TicketMail::class, 1);
});

it('keeps a committed reply and file if cancelling the previous mail fails', function () {
    $ticket = ticket($this->ana);
    answer($ticket);
    Cache::swap(Mockery::mock(Cache::getFacadeRoot())->makePartial());
    Cache::shouldReceive('put')->withArgs(fn (string $key): bool => str_ends_with($key, ':seen'))->once()->andThrow(new RuntimeException('Cache unavailable'));
    app(Conversation::class)->reply($this->ana, $ticket->id, 'More', [pdf()]);
    $file = $ticket->messages()->where('body', 'More')->sole()->files()->sole();
    Storage::disk('local')->assertExists($file->path);
});

it('never queues a tenantless fallback mail while migrations are pending', function () {
    app()->instance(Context::class, new class extends Context
    {
        public function tenant(): string
        {
            return 'one';
        }
    });
    Queue::fake([TellAbout::class]);
    ticket($this->ana);
    app()->instance(Tickets::READY, true);
    Schema::shouldReceive('hasTable')->with('sn_rules')->andReturnFalse();
    expect(fn () => Queue::pushed(TellAbout::class)->sole()->handle())->toThrow(RuntimeException::class);
    Notification::assertNothingSent();
});

it('keeps the pending answer when a customer close rolls back', function () {
    $ticket = ticket($this->ana);
    Queue::fake([TellAbout::class]);
    answer($ticket);
    DB::beginTransaction();
    app(Conversation::class)->close($this->ana, $ticket);
    DB::rollBack();
    Queue::pushed(TellAbout::class)->sole()->handle();
    Notification::assertSentToTimes($this->ana, TicketMail::class, 1);
});

it('cancels an answer even when the customer closes before the staff queue callback', function () {
    $ticket = ticket($this->ana);
    Queue::fake([TellAbout::class]);
    DB::transaction(function () use ($ticket) {
        DB::transaction(fn () => DB::afterCommit(fn () => app(Conversation::class)->close($this->ana, $ticket)));
        answer($ticket);
    });
    foreach (Queue::pushed(TellAbout::class) as $job) {
        $job->handle();
    }
    Notification::assertNotSentTo($this->ana, TicketMail::class);
    answer($ticket);
    Queue::pushed(TellAbout::class)->last()->handle();
    Notification::assertSentToTimes($this->ana, TicketMail::class, 1);
});

it('honors the customer closure after the original answer counter expires', function () {
    $ticket = ticket($this->ana);
    Queue::fake([TellAbout::class]);
    answer($ticket);
    $this->travel(20)->hours();
    app(Conversation::class)->close($this->ana, $ticket);
    $this->travel(5)->hours();
    Queue::pushed(TellAbout::class)->sole()->handle();
    Notification::assertNotSentTo($this->ana, TicketMail::class);
});

it('keeps a later answer current when an earlier dispatch fails late', function () {
    $ticket = ticket($this->ana);
    Queue::fake([TellAbout::class]);
    answer($ticket);
    $this->travel(2)->hours();
    answer($ticket);
    [$earlier, $later] = Queue::pushed(TellAbout::class)->all();
    $earlier->takeBack();
    expect(TellAbout::isOld(Occasion::Answered, $ticket->id, $earlier->number))->toBeTrue();
    $later->handle();
    Notification::assertSentToTimes($this->ana, TicketMail::class, 1);
});

it('never compares a new answer id with a pre-upgrade counter', function () {
    $ticket = ticket($this->ana);
    $key = "sunrice-ticket-mail:{$ticket->id}:answered";
    Cache::put($key, PHP_INT_MAX, now()->addDay());
    answer($ticket);
    Notification::assertSentToTimes($this->ana, TicketMail::class, 1);
    expect(Cache::get($key))->toBe(PHP_INT_MAX);
});

it('checks old answer mail against its own counter until a new answer supersedes it', function () {
    $ticket = ticket($this->ana);
    Queue::fake([TellAbout::class]);
    answer($ticket);
    $key = "sunrice-ticket-mail:{$ticket->id}:answered";
    $legacy = function (int $number) use ($ticket): TicketMail {
        $mail = new TicketMail(Occasion::Answered, $ticket, $number);
        $values = $mail->__serialize();
        unset($values["\0".TicketMail::class."\0legacy"]);
        $old = (new ReflectionClass(TicketMail::class))->newInstanceWithoutConstructor();
        $old->__unserialize($values);

        return $old;
    };
    Cache::forget($key.':v2');
    Cache::put($key, 1000, now()->addDay());
    expect($legacy(999)->shouldSend($this->ana))->toBeFalse()
        ->and($legacy(1000)->shouldSend($this->ana))->toBeTrue();
    $this->travel(2)->hours();
    answer($ticket);
    expect($legacy(1000)->shouldSend($this->ana))->toBeFalse();
});

it('rechecks a legacy answer after it enters the new delivery queue', function () {
    $ticket = ticket($this->ana);
    Queue::fake([TellAbout::class, Deliver::class]);
    answer($ticket);
    $key = "sunrice-ticket-mail:{$ticket->id}:answered";
    Cache::forget($key.':v2');
    Cache::put($key, PHP_INT_MAX, now()->addDay());
    legacyJob(Queue::pushed(TellAbout::class)->sole(), PHP_INT_MAX)->handle();
    $delivery = Queue::pushed(Deliver::class)->sole();
    app(Conversation::class)->close($this->ana, $ticket);
    app()->call([$delivery, 'handle']);
    Notification::assertNotSentTo($this->ana, TicketMail::class);
    expect(($this->history)()->where('event', 'tickets.customer.answered')->sole()->status)->toBe('skipped');
});
