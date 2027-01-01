<?php

use App\Models\Tenant;
use App\Models\User;
use Illuminate\Support\Facades\Http;

beforeEach(function (): void {
    config()->set('services.recaptcha.enabled', true);
    config()->set('services.recaptcha.secret', 'test-secret');
    config()->set('services.recaptcha.site_key', 'test-site-key');
});

it('blocks login when recaptcha token is missing', function (): void {
    $user = User::factory()->create();

    $response = $this->from('/login')->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $response->assertRedirect('/login');
    $response->assertSessionHasErrors('recaptcha');
    $this->assertGuest();
});

it('blocks registration when recaptcha verification fails', function (): void {
    Http::fake([
        'https://www.google.com/recaptcha/api/siteverify' => Http::response(['success' => false], 200),
    ]);

    $response = $this->from('/register')->post(route('register.store'), [
        'name' => 'Test User',
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'g-recaptcha-response' => 'bad-token',
    ]);

    $response->assertRedirect('/register');
    $response->assertSessionHasErrors('recaptcha');
    $this->assertGuest();
    expect(User::where('email', 'test@example.com')->exists())->toBeFalse();
});

it('allows login when recaptcha verification succeeds', function (): void {
    Http::fake([
        'https://www.google.com/recaptcha/api/siteverify' => Http::response(['success' => true], 200),
    ]);

    $user = User::factory()->create();

    $response = $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
        'g-recaptcha-response' => 'good-token',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('stores.create', absolute: false));
});

it('allows registration when recaptcha verification succeeds', function (): void {
    Http::fake([
        'https://www.google.com/recaptcha/api/siteverify' => Http::response(['success' => true], 200),
    ]);

    $subdomain = 'recaptcha-store-uji';
    $host = $subdomain.'.'.config('tenancy.domain_suffix');

    $response = $this->post(route('register.store'), [
        'name' => 'Recaptcha User',
        'email' => 'recaptcha@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'subdomain' => $subdomain,
        'g-recaptcha-response' => 'good-token',
    ]);

    $this->assertAuthenticated();

    $tenant = Tenant::query()
        ->whereHas('domains', fn ($query) => $query->where('domain', $host))
        ->first();
    expect($tenant)->not->toBeNull();
    $response->assertRedirect(route('stores.show', $tenant, absolute: false));
    if (function_exists('tenancy') && tenancy()->initialized) {
        tenancy()->end();
    }
    $tenant?->delete();
});

it('does not block auth when recaptcha is disabled', function (): void {
    config()->set('services.recaptcha.enabled', false);

    $user = User::factory()->create();

    $response = $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('stores.create', absolute: false));
    Http::assertNothingSent();
});

it('blocks forgot-password when recaptcha token is missing', function (): void {
    $user = User::factory()->create();

    $response = $this->from('/forgot-password')->post(route('password.email'), [
        'email' => $user->email,
    ]);

    $response->assertRedirect('/forgot-password');
    $response->assertSessionHasErrors('recaptcha');
});
