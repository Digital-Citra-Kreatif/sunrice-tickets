<?php

declare(strict_types=1);

use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Storage;
use Sunrice\Account\Events\Anonymized;
use Sunrice\Account\Profiles\Actions\AnonymizeAccount;
use Sunrice\Tickets\Attachment;
use Sunrice\Tickets\Conversation;
use Sunrice\Tickets\Kind;
use Sunrice\Tickets\Message;
use Sunrice\Tickets\State;
use Sunrice\Tickets\Ticket;
use Workbench\App\Models\User;

/** Somebody of an app that puts people away instead of deleting them. */
class PutAway extends User
{
    use SoftDeletes;

    protected $table = 'users';

    public function getDeletedAtColumn(): string
    {
        return 'remember_token'; // A column that is empty for all, and there already.
    }
}

beforeEach(function () {
    [$this->olga, $this->ana] = [user('Olga'), user('Ana')];
    $this->bakery = workspaces()->create($this->olga, 'Bakery');
    admit($this->ana, $this->bakery);
    $this->own = ticket($this->ana, $this->bakery, 'secret-own', 'secret-own', [picture()]);
    app(Conversation::class)->reply($this->olga, $this->own->id, 'secret-own of Olga');
    note($this->own, 'secret-own note');
    answer($this->own, 'Dear Ana, secret-own', [pdf()]);
    $this->others = ticket($this->olga, $this->bakery, 'Of Olga', 'Of Olga', [picture()]);
    $this->files = fn (): int => count(Storage::disk('local')->allFiles());
    $this->tick = fn () => $this->artisan('tickets:tick')->assertSuccessful()->run();
    $this->lose = function (User ...$people): Closure { // Their rows are gone, and nobody is told. What comes back puts them back.
        $rows = DB::table('users')->whereIn('id', array_column($people, 'id'));
        $kept = $rows->get()->map(fn (object $row): array => (array) $row)->all();
        $rows->delete();

        return fn () => DB::table('users')->insert($kept);
    };
});

it('takes the texts and files out of the tickets of somebody who is removed, and closes them', function (Closure $remove, bool $stays) {
    $rows = fn (): array => [Ticket::query()->count(), Message::query()->count()];
    $before = $rows();
    expect(($this->files)())->toBe(3);
    $remove->call($this);

    expect(json_encode([DB::table('support_tickets')->get(), DB::table('support_messages')->get()]))->not->toContain('secret-own')
        ->and($rows())->toBe($before)->and(($this->files)())->toBe(1)->and(Attachment::query()->count())->toBe(1)
        ->and([$this->own->refresh()->state, $this->own->subject, $this->own->opener_id === $this->ana->id])->toBe([State::Closed, null, true])
        ->and([$this->others->refresh()->state, $this->others->subject])->toBe([State::Open, 'Of Olga'])
        ->and(User::query()->whereKey($this->ana->id)->exists())->toBe($stays);
})->with([
    'anonymized' => [fn () => app(AnonymizeAccount::class)->handle($this->ana), true],
    'anonymized while tickets are off' => [function () {
        settings(['tickets' => false]);
        app(AnonymizeAccount::class)->handle($this->ana);
    }, true],
    'deleted' => [fn () => $this->ana->delete(), false],
]);

it('takes only what they wrote as a customer out of the tickets of others', function () {
    app(Conversation::class)->reply($this->olga, $this->own->id, 'By Olga');
    app(Conversation::class)->forget($this->olga->id);
    expect($this->own->refresh()->subject)->toBe('secret-own')->and($this->own->state)->toBe(State::Open)
        ->and($this->own->messages()->where('author_id', $this->olga->id)->whereNotNull('body')->count())->toBe(0)
        ->and($this->own->messages()->whereNotNull('body')->count())->toBe(3)
        ->and($this->others->refresh()->subject)->toBeNull();
});

it('keeps the answers and notes of a colleague who goes: they are of the company', function () {
    colleague()->delete();
    expect($this->own->refresh()->messages()->whereNull('body')->count())->toBe(0)->and($this->own->subject)->toBe('secret-own')->and(($this->files)())->toBe(3);
});

it('removes nothing when the account stays after all', function () {
    Event::listen(Anonymized::class, fn () => throw new RuntimeException('Not this one.'));
    expect(fn () => app(AnonymizeAccount::class)->handle($this->ana))->toThrow(RuntimeException::class);
    expect($this->own->refresh()->subject)->toBe('secret-own')->and($this->own->state)->toBe(State::Answered)
        ->and($this->own->messages()->whereNull('body')->count())->toBe(0)->and([Attachment::query()->count(), ($this->files)()])->toBe([3, 3]);
});

it('leaves somebody who is only put away', function () {
    $ana = PutAway::query()->withoutGlobalScopes()->findOrFail($this->ana->id);
    $ana->delete();
    expect($ana->exists)->toBeTrue()->and($this->own->refresh()->subject)->toBe('secret-own');
});

it('stays closed and empty, whoever tries', function () {
    app(Conversation::class)->forget($this->ana->id);
    $rina = staff('Rina', 'tickets.view', 'tickets.answer');
    $url = "/admin/tickets/{$this->own->id}";
    $seen = $this->own->messages()->max('id');
    $gone = 'What was in this ticket is removed, so nothing can be added.';
    desk($rina)->post("{$url}/answer", ['body' => 'secret-own', 'seen' => $seen, 'files' => [picture()]])->assertSessionHasErrors(['body' => $gone]);
    desk($rina)->post("{$url}/note", ['note' => 'secret-own'])->assertSessionHasErrors();
    customer($this->olga)->post("/app/tickets/{$this->own->id}/reply", ['body' => 'secret-own'])->assertSessionHasErrors('body');
    expect($this->own->messages()->whereNotNull('body')->count())->toBe(0)->and(($this->files)())->toBe(1);

    $page = props(desk($rina)->get($url));
    expect([$page['removed'], $page['ticket']['subject'], array_filter(array_column($page['messages'], 'body')), array_merge(...array_column($page['messages'], 'files'))])->toBe([true, null, [], []]);
    expect(props(customer($this->olga)->get("/app/tickets/{$this->own->id}"))['ticket']['takesReplies'])->toBeFalse();
});

it('tries again what the disk kept, also while tickets are off', function () {
    $path = Attachment::query()->orderBy('id')->first()->path;
    $disk = Storage::disk('local');
    $broken = Mockery::mock($disk)->makePartial();
    $broken->shouldReceive('delete', 'deleteDirectory')->andReturn(false);
    Storage::set('local', $broken);
    app(Conversation::class)->forget($this->ana->id);
    expect([Attachment::query()->count(), $disk->exists($path)])->toBe([3, true]); // It still knows of them.

    Storage::set('local', $disk);
    settings(['tickets' => false]);
    $this->artisan('tickets:tick')->assertSuccessful()->run();
    expect([Attachment::query()->count(), $disk->exists($path)])->toBe([1, false]);
});

it('does no harm the second time', function () {
    app(Conversation::class)->forget($this->ana->id);
    $was = [DB::table('support_tickets')->get(), DB::table('support_messages')->get(), DB::table('support_files')->get()];
    app(Conversation::class)->forget($this->ana->id);
    expect([DB::table('support_tickets')->get(), DB::table('support_messages')->get(), DB::table('support_files')->get()])->toEqual($was);
});

it('takes a file along that no row knows of: the process died while it was saved', function () {
    $lost = "support/{$this->own->id}/lost.jpg";
    Storage::disk('local')->put($lost, 'x');
    $others = "support/{$this->others->id}/lost.jpg";
    Storage::disk('local')->put($others, 'x');
    app(Conversation::class)->forget($this->ana->id);
    expect([Storage::disk('local')->exists($lost), Storage::disk('local')->exists($others)])->toBe([false, true]);
});

it('tries again for who is gone and whose texts stayed, also while tickets are off', function (Closure $gone) {
    app(Conversation::class)->reply($this->ana, $this->own->id, 'secret-own again');
    $this->others->messages()->forceCreate(['author_id' => $this->ana->id, 'kind' => Kind::Customer, 'body' => 'secret-own in that of Olga']);
    $gone->call($this);
    expect($this->own->refresh()->subject)->toBe('secret-own');
    settings(['tickets' => false]);
    ($this->tick)();
    expect($this->own->refresh()->subject)->toBe('secret-own'); // They could be missing for a moment only.
    $this->travel(1)->days();
    ($this->tick)();
    expect(json_encode([DB::table('support_tickets')->get(), DB::table('support_messages')->get()]))->not->toContain('secret-own')
        ->and([($this->files)(), $this->others->refresh()->subject, $this->own->refresh()->state])->toBe([1, 'Of Olga', State::Closed]);
})->with([
    'the removal failed' => [function () {
        $broken = true;
        DB::beforeExecuting(function (string $sql) use (&$broken): void {
            $broken && str_contains($sql, 'update') && str_contains($sql, 'support_messages') && throw new RuntimeException('Not now.');
        });
        expect(fn () => $this->ana->delete())->toThrow(RuntimeException::class, 'Not now.');
        $broken = false;
    }],
    'deleted with a query, which tells nobody' => [fn () => User::query()->whereKey($this->ana->id)->delete()],
]);

it('leaves the texts of who is only put away to the command too', function () {
    config(['auth.providers.users.model' => PutAway::class]);
    PutAway::query()->findOrFail($this->ana->id)->delete();
    ($this->tick)();
    $this->travel(2)->days();
    ($this->tick)();
    expect(PutAway::query()->find($this->ana->id))->toBeNull()->and($this->own->refresh()->subject)->toBe('secret-own');
});

/** Runs the command every hour, and says after which hours the texts of Ana were gone. */
function hourly(int $hours): array
{
    $gone = [];
    foreach (range(1, $hours) as $hour) {
        test()->travel(1)->hours();
        (test()->tick)();
        test()->own->refresh()->subject === null && $gone[] = $hour;
    }

    return $gone;
}

it('waits a day in which somebody is missing in every run', function () {
    ($this->lose)($this->ana);
    ($this->tick)();
    expect(hourly(25))->toBe([24, 25])->and(($this->files)())->toBe(1);
});

it('starts the day again when somebody was back in between', function () {
    $back = ($this->lose)($this->ana);
    expect(hourly(20))->toBe([]);
    $back();
    expect(hourly(1))->toBe([]);
    ($this->lose)($this->ana);
    expect(hourly(24))->toBe([])->and(hourly(1))->toBe([1]);
});

it('starts the day again when the cache forgot it', function () {
    ($this->lose)($this->ana);
    expect(hourly(20))->toBe([]);
    Cache::flush();
    expect(hourly(24))->toBe([])->and(hourly(1))->toBe([1]);
});

it('empties nothing while there are no people at all', function () {
    DB::table($this->bakery->getTable())->delete(); // The database keeps an owner as long as there is a workspace.
    ($this->lose)($this->ana);
    $back = ($this->lose)(...User::query()->get());
    expect(User::query()->count())->toBe(0)->and(hourly(30))->toBe([])->and($this->others->refresh()->subject)->toBe('Of Olga');
    $back(); // Half of the restore: the row of Ana isn't there yet, and the day only starts now.
    expect(hourly(24))->toBe([])->and(($this->files)())->toBe(3)->and(hourly(1))->toBe([1]);
});

it('looks at the different authors, and not at every message', function () {
    $asked = [];
    DB::listen(function ($query) use (&$asked): void {
        str_contains($query->sql, 'support_messages') && $asked[] = $query->sql;
    });
    expect(app(Conversation::class)->leftBehind())->toBe([])->and($asked)->toHaveCount(2)
        ->and($asked[0])->toContain('from (select distinct')->and($asked[1])->toContain('where 0 = 1'); // Nobody is missing.
});
