<?php

use App\Models\Tenant;
use App\Models\User;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated users without a store are redirected from dashboard to store creation', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('stores.create'));
});

test('authenticated users with a store are redirected from dashboard straight to their store', function () {
    $user = User::factory()->create();
    $tenant = Tenant::create([
        'owner_id' => $user->id,
        'name' => 'Toko Redirect Uji',
        'plan' => 'standard',
    ]);
    $tenant->createDomain(['domain' => 'toko-redirect-uji.'.config('tenancy.domain_suffix')]);

    try {
        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertRedirect(route('stores.show', $tenant));
    } finally {
        if (function_exists('tenancy') && tenancy()->initialized) {
            tenancy()->end();
        }
        $tenant->delete();
    }
});

test('admin users are redirected from dashboard to the super admin stores list', function () {
    $admin = User::factory()->create(['is_admin' => true]);

    $this->actingAs($admin)
        ->get(route('dashboard'))
        ->assertRedirect(route('admin.stores.index'));
});
