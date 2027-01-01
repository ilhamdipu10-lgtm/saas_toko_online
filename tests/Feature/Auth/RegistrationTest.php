<?php

use App\Models\Tenant;
use App\Models\Tenant\Product;
use App\Models\User;
use Illuminate\Support\Facades\File;
use Laravel\Fortify\Features;

beforeEach(function () {
    $this->skipUnlessFortifyHas(Features::registration());
});

afterEach(function (): void {
    if (function_exists('tenancy') && tenancy()->initialized) {
        tenancy()->end();
    }
});

test('registration screen can be rendered', function () {
    $response = $this->get(route('register'));

    $response->assertOk();
});

test('registration screen receives claimed subdomain from query', function () {
    $response = $this->get(route('register', ['subdomain' => 'kopi-senja-baru', 'plan' => 'standard']));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('auth/register')
            ->where('claimedSubdomain', 'kopi-senja-baru')
            ->where('claimedPlan', 'standard')
        );
});

test('new users can register and receive one store automatically', function () {
    config()->set('services.recaptcha.enabled', false);

    $subdomain = 'test-store-reg';
    $host = $subdomain.'.'.config('tenancy.domain_suffix');

    $response = $this->post(route('register.store'), [
        'name' => 'Test User',
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'subdomain' => $subdomain,
    ]);

    $user = User::where('email', 'test@example.com')->first();
    $tenant = Tenant::query()
        ->whereHas('domains', fn ($query) => $query->where('domain', $host))
        ->first();

    $this->assertAuthenticated();
    expect($user)->not->toBeNull();
    expect($tenant)->not->toBeNull();
    $response->assertRedirect(route('stores.show', $tenant, absolute: false));
    expect($tenant->owner_id)->toBe($user->id);
    expect($user->tenants()->count())->toBe(1);

    $tenant?->delete();
});

test('registration requires a store subdomain and does not create an orphan user', function () {
    config()->set('services.recaptcha.enabled', false);

    $this->from('/register')->post(route('register.store'), [
        'name' => 'No Store User',
        'email' => 'nostore@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertSessionHasErrors('subdomain');

    expect(User::where('email', 'nostore@example.com')->exists())->toBeFalse();
    $this->assertGuest();
});

test('new users registering with a claimed subdomain get their store provisioned automatically', function () {
    config()->set('services.recaptcha.enabled', false);

    $subdomain = 'toko-klaim-uji';
    $host = $subdomain.'.'.config('tenancy.domain_suffix');

    $response = $this->post(route('register.store'), [
        'name' => 'Pemilik Klaim',
        'email' => 'klaim@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'subdomain' => $subdomain,
        'store_name' => 'Toko Klaim Uji',
        'plan' => 'standard',
    ]);

    $user = User::where('email', 'klaim@example.com')->first();
    expect($user)->not->toBeNull();

    $tenant = Tenant::query()
        ->whereHas('domains', fn ($query) => $query->where('domain', $host))
        ->first();

    $this->assertAuthenticated();
    expect($tenant)->not->toBeNull();
    $response->assertRedirect(route('stores.show', $tenant, absolute: false));
    expect($tenant->owner_id)->toBe($user->id);
    expect($tenant->name)->toBe('Toko Klaim Uji');
    expect($tenant->plan)->toBe('standard');

    try {
        $databaseFile = database_path($tenant->database()->getName());
        expect(File::exists($databaseFile))->toBeTrue();
        expect($tenant->run(fn (): int => Product::count()))->toBeGreaterThan(0);
    } finally {
        $tenant->delete();
    }
});

test('registration fails without creating an orphan user when claimed subdomain is taken or reserved', function () {
    config()->set('services.recaptcha.enabled', false);

    $owner = User::factory()->create();
    $takenSubdomain = 'sudah-dipakai-uji';
    $takenTenant = Tenant::create([
        'owner_id' => $owner->id,
        'name' => 'Toko Terdaftar',
        'plan' => 'starter',
    ]);
    $takenTenant->createDomain(['domain' => $takenSubdomain.'.'.config('tenancy.domain_suffix')]);

    try {
        $this->from('/register')->post(route('register.store'), [
            'name' => 'Calon Duplikat',
            'email' => 'duplikat@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'subdomain' => $takenSubdomain,
        ])->assertSessionHasErrors('subdomain');

        expect(User::where('email', 'duplikat@example.com')->exists())->toBeFalse();
        $this->assertGuest();

        $this->from('/register')->post(route('register.store'), [
            'name' => 'Calon Reserved',
            'email' => 'reserved@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'subdomain' => 'admin',
        ])->assertSessionHasErrors('subdomain');

        expect(User::where('email', 'reserved@example.com')->exists())->toBeFalse();
    } finally {
        $takenTenant->delete();
    }
});
