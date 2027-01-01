<?php

use App\Models\Tenant;
use App\Models\Tenant\Order;
use App\Models\Tenant\Product;
use App\Models\User;
use App\Services\TenantStoreSeeder;
use Illuminate\Support\Facades\File;

/**
 * Creates a tenant (which creates + migrates its own SQLite database),
 * runs $callback, then deletes the tenant so its database file is removed.
 */
function withTestTenant(User $owner, string $subdomain, callable $callback): void
{
    $tenant = Tenant::create([
        'owner_id' => $owner->id,
        'name' => 'Toko Uji '.ucfirst($subdomain),
        'plan' => 'standard',
        'description' => 'Toko untuk pengujian',
    ]);
    $tenant->createDomain(['domain' => $subdomain.'.'.config('tenancy.domain_suffix')]);
    app(TenantStoreSeeder::class)->seed($tenant, 'starter');

    try {
        $callback($tenant);
    } finally {
        if (tenancy()->initialized) {
            tenancy()->end();
        }
        $tenant->delete();
    }
}

afterEach(function (): void {
    if (function_exists('tenancy') && tenancy()->initialized) {
        tenancy()->end();
    }
});

test('user can create a store with its own database and starter catalog', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->post(route('stores.store'), [
        'name' => 'Toko Uji Coba',
        'subdomain' => 'toko-uji-coba',
        'plan' => 'standard',
        'description' => 'Toko percobaan dari test',
    ]);

    $host = 'toko-uji-coba.'.config('tenancy.domain_suffix');
    $tenant = Tenant::query()
        ->whereHas('domains', fn ($query) => $query->where('domain', $host))
        ->first();
    expect($tenant)->not->toBeNull();
    $response->assertRedirect(route('stores.show', $tenant));
    expect($tenant->name)->toBe('Toko Uji Coba');
    expect($tenant->domains->first()?->domain)->toBe($host);

    $databaseFile = database_path($tenant->database()->getName());
    expect(File::exists($databaseFile))->toBeTrue();

    $productCount = $tenant->run(fn (): int => Product::count());
    expect($productCount)->toBeGreaterThan(0);

    $tenant->delete();
    expect(File::exists($databaseFile))->toBeFalse();
});

test('taken subdomain cannot be used for a new store', function () {
    $owner = User::factory()->create();
    $user = User::factory()->create();
    $this->actingAs($user);

    withTestTenant($owner, 'toko-sudah-ada', function (): void {
        $this->post(route('stores.store'), [
            'name' => 'Toko Duplikat',
            'subdomain' => 'toko-sudah-ada',
            'plan' => 'standard',
        ])->assertSessionHasErrors('subdomain');
    });
});

test('only the store owner can access the store admin', function () {
    $owner = User::factory()->create();
    $stranger = User::factory()->create();

    withTestTenant($owner, 'toko-pemilik-uji', function (Tenant $tenant) use ($owner, $stranger): void {
        $this->actingAs($owner)
            ->get(route('stores.show', $tenant))
            ->assertOk();

        // Tenant models must be materialized to arrays inside run();
        // these pages would 500 during Inertia serialization otherwise.
        $this->actingAs($owner)->get(route('stores.products.index', $tenant))->assertOk();
        $this->actingAs($owner)->get(route('stores.categories.index', $tenant))->assertOk();
        $this->actingAs($owner)->get(route('stores.orders.index', $tenant))->assertOk();
        $this->actingAs($owner)->get(route('stores.settings.edit', $tenant))->assertOk();

        $this->actingAs($stranger)
            ->get(route('stores.show', $tenant))
            ->assertForbidden();
    });
});

test('tenant storefront is served on its subdomain', function () {
    $owner = User::factory()->create();

    withTestTenant($owner, 'etalase-uji', function (): void {
        $host = 'etalase-uji.'.config('tenancy.domain_suffix');

        $this->get('http://'.$host.'/')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('storefront/home')
                ->has('products')
                ->has('categories.0.products_count')
                ->where('activePromo', false)
                ->where('tenantStore.name', 'Toko Uji Etalase-uji')
            );

        $this->get('http://'.$host.'/?promo=1')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('storefront/home')
                ->where('activePromo', true)
                ->has('products')
            );
    });
});

test('storefront checkout creates an order and reduces stock', function () {
    $owner = User::factory()->create();

    withTestTenant($owner, 'checkout-uji', function (Tenant $tenant): void {
        $host = 'checkout-uji.'.config('tenancy.domain_suffix');

        $product = $tenant->run(fn (): Product => Product::query()->firstOrFail());
        $initialStock = $product->stock;

        $this->withSession(['cart' => [$product->id => 2]])
            ->post('http://'.$host.'/checkout', [
                'customer_name' => 'Pembeli Uji',
                'customer_phone' => '081234567890',
                'customer_address' => 'Jl. Uji No. 1, Jakarta',
                'payment_method' => 'cod',
            ])
            ->assertRedirect('http://'.$host.'/checkout/success/'.collect()->pipe(function () use ($tenant) {
                // Order code is generated server-side; read it back from the tenant DB.
                return $tenant->run(fn (): string => Order::firstOrFail()->code);
            }));

        $remainingStock = $tenant->run(fn (): int => Product::findOrFail($product->id)->stock);
        expect($remainingStock)->toBe($initialStock - 2);
    });
});

test('a user account can only own one store', function () {
    $owner = User::factory()->create();

    withTestTenant($owner, 'toko-satu-akun', function (Tenant $tenant) use ($owner): void {
        $this->actingAs($owner)
            ->get(route('stores.create'))
            ->assertRedirect(route('stores.show', $tenant))
            ->assertSessionHas('error');

        $this->actingAs($owner)
            ->post(route('stores.store'), [
                'name' => 'Toko Kedua',
                'subdomain' => 'toko-kedua-akun',
                'plan' => 'standard',
            ])
            ->assertRedirect(route('stores.show', $tenant))
            ->assertSessionHas('error');

        expect($owner->tenants()->count())->toBe(1);
    });
});

test('store owner can view and switch storefront templates', function () {
    $owner = User::factory()->create();
    $stranger = User::factory()->create();

    withTestTenant($owner, 'template-uji', function (Tenant $tenant) use ($owner, $stranger): void {
        $host = 'template-uji.'.config('tenancy.domain_suffix');

        $this->actingAs($owner)
            ->get(route('stores.templates.index', $tenant))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('store-admin/templates')
                ->where('currentTemplate', 'marketplace')
                ->has('templates', 3)
            );

        $this->actingAs($owner)
            ->put(route('stores.templates.update', $tenant), [
                'template' => 'minimalist',
            ])
            ->assertRedirect();

        $this->get('http://'.$host.'/')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('storefront/home')
                ->where('tenantStore.template', 'minimalist')
            );

        $this->actingAs($owner)
            ->put(route('stores.templates.update', $tenant), [
                'template' => 'unknown-template',
            ])
            ->assertSessionHasErrors('template');

        $this->actingAs($stranger)
            ->put(route('stores.templates.update', $tenant), [
                'template' => 'catalog',
            ])
            ->assertForbidden();
    });
});
