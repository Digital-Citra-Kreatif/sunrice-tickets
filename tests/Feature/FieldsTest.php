<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Sunrice\Tickets\Ticket;
use Workbench\App\RelatedService;

beforeEach(function () {
    config(['sunrice-tickets.fields' => ['service' => RelatedService::class]]);
    $this->ana = user('Ana');
    $this->studio = workspaces()->create($this->ana, 'Studio');
    $this->service = DB::table('services')->insertGetId(['owner_id' => $this->ana->id, 'workspace_id' => $this->studio->id, 'name' => 'Studio Shop']);
    $this->form = ['workspace_id' => $this->studio->id, 'subject' => 'Domain', 'body' => 'How do I change it?', 'fields' => ['service' => (string) $this->service, 'ignored' => 'secret']];
    $this->open = function () {
        customer($this->ana)->post('/app/tickets', $this->form)->assertSessionHasNoErrors();

        return Ticket::query()->sole();
    };
});

it('keeps only registered keys and resolves labels again for each reader', function () {
    $staff = staff('Sara', 'tickets.view', 'services.view');
    $viewer = staff('Vera', 'tickets.view');
    $member = user('Mia');
    $membership = admit($member, $this->studio);
    expect(props(customer($member)->get('/app/tickets/new')))->not->toHaveKey('fields');
    expect(props(customer($this->ana)->get('/app/tickets/new'))['fields'])->toBe([
        $this->studio->id => [['name' => 'service', 'label' => 'Related service', 'options' => [['value' => (string) $this->service, 'label' => 'Studio Shop']]]],
    ]);
    $ticket = ($this->open)();
    expect($ticket->fields)->toBe(['service' => (string) $this->service]);
    DB::table('services')->update(['name' => 'New name']);
    $path = "/tickets/{$ticket->id}";
    $details = [['label' => 'Related service', 'text' => 'New name']];
    expect(props(customer($this->ana)->get("/app{$path}"))['details'])->toBe($details)
        ->and(props(desk($staff)->get("/admin{$path}"))['details'])->toBe($details)
        ->and(props(desk($viewer)->get("/admin{$path}")))->not->toHaveKey('details');
    customer($member)->get("/app{$path}")->assertNotFound();
    config(['sunrice-tickets.fields' => []]);
    expect(props(customer($this->ana)->get("/app{$path}")))->not->toHaveKey('details');
    transfer($this->studio, $membership);
    $this->ana->delete();
    expect($ticket->refresh()->fields)->toBeNull();
});

it('rejects an unoffered choice without creating anything', function (string $case) {
    $mia = user('Mia');
    $form = $this->form;
    $who = $this->ana;
    match ($case) {
        'member' => [$who = $mia, admit($mia, $this->studio)],
        'account' => $form['workspace_id'] = null,
        'another workspace' => $form['workspace_id'] = workspaces()->create($who, 'Other')->id,
        'another owner' => DB::table('services')->update(['owner_id' => $mia->id]),
        'deleted' => DB::table('services')->delete(),
        'wrong shape' => $form['fields'] = 'x',
        'array' => $form['fields']['service'] = [$this->service],
        'malformed' => $form['fields']['service'] .= 'abc',
    };
    customer($who)->post('/app/tickets', $form)->assertSessionHasErrors(['fields.service' => 'This option is no longer available.']);
    expect(Ticket::query()->count())->toBe(0);
})->with(['member', 'account', 'another workspace', 'another owner', 'deleted', 'wrong shape', 'array', 'malformed']);

it('omits a lost service on both pages while keeping the conversation', function (string $case) {
    $staff = staff('Sara', 'tickets.view', 'services.view');
    $ticket = ($this->open)();
    $mia = user('Mia');
    match ($case) {
        'moved' => DB::table('services')->update(['workspace_id' => workspaces()->create($this->ana, 'Other')->id]),
        'sold' => DB::table('services')->update(['owner_id' => $mia->id]),
        'transferred' => transfer($this->studio, admit($mia, $this->studio)),
        'deleted' => DB::table('services')->delete(),
    };
    expect(props(customer($this->ana)->get("/app/tickets/{$ticket->id}")))->not->toHaveKey('details')
        ->and(props(desk($staff)->get("/admin/tickets/{$ticket->id}")))->not->toHaveKey('details');
})->with(['moved', 'sold', 'transferred', 'deleted']);

it('accepts no choice', function () {
    unset($this->form['fields']['service']);
    expect(($this->open)()->fields)->toBeNull();
});

it('never takes the stored key from a reply or sends it to a list', function () {
    $ticket = ($this->open)();
    customer($this->ana)->post("/app/tickets/{$ticket->id}/reply", ['body' => 'Hello', 'fields' => ['service' => '999']])->assertSessionHasNoErrors();
    expect($ticket->refresh()->fields)->toBe(['service' => (string) $this->service]);
    foreach ([customer($this->ana)->get('/app/tickets'), desk(colleague())->get('/admin/tickets')] as $list) {
        expect(props($list)['tickets']['rows'][0])->not->toHaveKeys(['fields', 'details']);
    }
});
