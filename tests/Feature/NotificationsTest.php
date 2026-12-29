<?php

declare(strict_types=1);

use Illuminate\Notifications\ChannelManager;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Queue;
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
    expect($page['history'])->toBe([])->and($page['events'])->toHaveCount(6);
    foreach ($page['events'] as $key => $event) {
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

it('keeps a queued legacy job and a legacy mail readable', function () {
    Queue::fake([TellAbout::class]);
    $ticket = ticket($this->ana);
    $job = Queue::pushed(TellAbout::class)->sole();
    foreach (['tenant', 'identity'] as $name) {
        (new ReflectionProperty(TellAbout::class, $name))->setValue($job, null);
    }
    unserialize(serialize($job))->handle();
    expect(($this->history)()->sole()->status)->toBe('sent');
    $mail = new TicketMail(Occasion::Opened, $ticket, $job->number);
    expect(unserialize(serialize($mail))->toMail()->subject)->toBe("New ticket #{$ticket->id}");
});
