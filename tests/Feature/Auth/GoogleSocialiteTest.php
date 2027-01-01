<?php

use App\Models\Tenant;
use App\Models\User;
use Laravel\Socialite\Contracts\User as SocialiteUserContract;
use Laravel\Socialite\Facades\Socialite;

function fakeGoogleUser(array $attributes = []): SocialiteUserContract
{
    $defaults = [
        'id' => 'google-123',
        'name' => 'Budi Toko',
        'email' => 'budi@example.com',
        'raw' => ['email_verified' => true],
    ];

    $data = array_merge($defaults, $attributes);

    return new class($data) implements SocialiteUserContract
    {
        /** @param array<string, mixed> $data */
        public function __construct(private array $data) {}

        public function getId(): string
        {
            return $this->data['id'];
        }

        public function getNickname(): ?string
        {
            return null;
        }

        public function getName(): ?string
        {
            return $this->data['name'];
        }

        public function getEmail(): ?string
        {
            return $this->data['email'];
        }

        public function getAvatar(): ?string
        {
            return null;
        }

        public function getRaw(): array
        {
            return $this->data['raw'];
        }

        public function setRaw(array $user): self
        {
            $this->data['raw'] = $user;

            return $this;
        }

        public function offsetExists(mixed $offset): bool
        {
            return isset($this->data[$offset]);
        }

        public function offsetGet(mixed $offset): mixed
        {
            return $this->data[$offset] ?? null;
        }

        public function offsetSet(mixed $offset, mixed $value): void
        {
            $this->data[$offset] = $value;
        }

        public function offsetUnset(mixed $offset): void
        {
            unset($this->data[$offset]);
        }
    };
}

it('redirects to Google when configured', function (): void {
    config()->set('services.google.client_id', 'client-id');
    config()->set('services.google.client_secret', 'secret');
    config()->set('services.google.redirect', 'http://saas-toko-online.test/auth/google/callback');

    $provider = Mockery::mock();
    $provider->shouldReceive('scopes')->once()->with(['openid', 'email', 'profile'])->andReturnSelf();
    $provider->shouldReceive('redirect')->once()->andReturn(redirect('https://accounts.google.com/o/oauth2/auth'));

    Socialite::shouldReceive('driver')->with('google')->andReturn($provider);

    $this->get('/auth/google')
        ->assertRedirect('https://accounts.google.com/o/oauth2/auth');
});

it('shows an error when Google login is not configured', function (): void {
    config()->set('services.google.client_id', null);

    $this->get('/auth/google')
        ->assertRedirect(route('login'))
        ->assertSessionHas('error');
});

it('creates and logs in a user from a verified Google account', function (): void {
    config()->set('services.google.client_id', 'client-id');
    config()->set('services.google.client_secret', 'secret');

    $provider = Mockery::mock();
    $provider->shouldReceive('user')->once()->andReturn(fakeGoogleUser());
    Socialite::shouldReceive('driver')->with('google')->andReturn($provider);

    $response = $this->get('/auth/google/callback');

    $response->assertRedirect(route('stores.create'));
    $this->assertAuthenticated();

    $user = User::where('email', 'budi@example.com')->first();
    expect($user)->not->toBeNull();
    expect($user->google_id)->toBe('google-123');
    expect($user->email_verified_at)->not->toBeNull();
});

it('links an existing verified-email user to Google', function (): void {
    config()->set('services.google.client_id', 'client-id');
    config()->set('services.google.client_secret', 'secret');

    $user = User::factory()->create(['email' => 'budi@example.com', 'google_id' => null]);

    $provider = Mockery::mock();
    $provider->shouldReceive('user')->once()->andReturn(fakeGoogleUser());
    Socialite::shouldReceive('driver')->with('google')->andReturn($provider);

    $this->get('/auth/google/callback')->assertRedirect(route('stores.create'));

    $user->refresh();
    expect($user->google_id)->toBe('google-123');
    $this->assertAuthenticatedAs($user);
});

it('rejects Google login when Google email is not verified', function (): void {
    config()->set('services.google.client_id', 'client-id');
    config()->set('services.google.client_secret', 'secret');

    $provider = Mockery::mock();
    $provider->shouldReceive('user')->once()->andReturn(fakeGoogleUser([
        'email' => 'baru@example.com',
        'raw' => ['email_verified' => false],
    ]));
    Socialite::shouldReceive('driver')->with('google')->andReturn($provider);

    $this->get('/auth/google/callback')
        ->assertRedirect(route('login'))
        ->assertSessionHas('error');

    $this->assertGuest();
    expect(User::where('email', 'baru@example.com')->exists())->toBeFalse();
});

it('redirects to login when Google callback fails', function (): void {
    config()->set('services.google.client_id', 'client-id');
    config()->set('services.google.client_secret', 'secret');

    $provider = Mockery::mock();
    $provider->shouldReceive('user')->once()->andThrow(new RuntimeException('OAuth failed'));
    Socialite::shouldReceive('driver')->with('google')->andReturn($provider);

    $this->get('/auth/google/callback')
        ->assertRedirect(route('login'))
        ->assertSessionHas('error');

    $this->assertGuest();
});

it('provisions a claimed store when registering via Google with a subdomain', function (): void {
    config()->set('services.google.client_id', 'client-id');
    config()->set('services.google.client_secret', 'secret');
    config()->set('services.google.redirect', 'http://saas-toko-online.test/auth/google/callback');

    $subdomain = 'toko-google-uji';
    $host = $subdomain.'.'.config('tenancy.domain_suffix');

    $redirectProvider = Mockery::mock();
    $redirectProvider->shouldReceive('scopes')->once()->with(['openid', 'email', 'profile'])->andReturnSelf();
    $redirectProvider->shouldReceive('redirect')->once()->andReturn(redirect('https://accounts.google.com/o/oauth2/auth'));

    $callbackProvider = Mockery::mock();
    $callbackProvider->shouldReceive('user')->once()->andReturn(fakeGoogleUser([
        'id' => 'google-store-1',
        'email' => 'tokogoogle@example.com',
    ]));

    Socialite::shouldReceive('driver')->with('google')->andReturn($redirectProvider, $callbackProvider);

    $this->get('/auth/google?subdomain='.$subdomain.'&plan=pro&store_name=Toko%20Google%20Uji')
        ->assertRedirect('https://accounts.google.com/o/oauth2/auth');

    $response = $this->get('/auth/google/callback');
    $this->assertAuthenticated();

    $user = User::where('email', 'tokogoogle@example.com')->first();
    $tenant = Tenant::query()
        ->whereHas('domains', fn ($query) => $query->where('domain', $host))
        ->first();

    expect($user)->not->toBeNull();
    expect($tenant)->not->toBeNull();
    $response->assertRedirect(route('stores.show', $tenant));
    expect($tenant->owner_id)->toBe($user->id);
    expect($tenant->name)->toBe('Toko Google Uji');
    expect($tenant->plan)->toBe('standard');

    if (function_exists('tenancy') && tenancy()->initialized) {
        tenancy()->end();
    }
    $tenant->delete();
});

it('does not create a second store when an existing store owner signs in via Google with a claimed subdomain', function (): void {
    config()->set('services.google.client_id', 'client-id');
    config()->set('services.google.client_secret', 'secret');
    config()->set('services.google.redirect', 'http://saas-toko-online.test/auth/google/callback');

    $user = User::factory()->create(['email' => 'sudahpunya@example.com', 'google_id' => 'google-existing-1']);
    $existingTenant = Tenant::create([
        'owner_id' => $user->id,
        'name' => 'Toko Pertama',
        'plan' => 'standard',
    ]);
    $existingTenant->createDomain(['domain' => 'toko-pertama-google.'.config('tenancy.domain_suffix')]);

    $redirectProvider = Mockery::mock();
    $redirectProvider->shouldReceive('scopes')->once()->with(['openid', 'email', 'profile'])->andReturnSelf();
    $redirectProvider->shouldReceive('redirect')->once()->andReturn(redirect('https://accounts.google.com/o/oauth2/auth'));

    $callbackProvider = Mockery::mock();
    $callbackProvider->shouldReceive('user')->once()->andReturn(fakeGoogleUser([
        'id' => 'google-existing-1',
        'email' => 'sudahpunya@example.com',
    ]));

    Socialite::shouldReceive('driver')->with('google')->andReturn($redirectProvider, $callbackProvider);

    try {
        $this->get('/auth/google?subdomain=toko-kedua-google')
            ->assertRedirect('https://accounts.google.com/o/oauth2/auth');

        $this->get('/auth/google/callback')
            ->assertRedirect(route('stores.show', $existingTenant))
            ->assertSessionHas('error');

        expect($user->tenants()->count())->toBe(1);
    } finally {
        if (function_exists('tenancy') && tenancy()->initialized) {
            tenancy()->end();
        }
        $existingTenant->delete();
    }
});
