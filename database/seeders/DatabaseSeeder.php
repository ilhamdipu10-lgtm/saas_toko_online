<?php

namespace Database\Seeders;

use App\Models\Tenant;
use App\Models\Tenant\StoreSetting;
use App\Models\User;
use App\Services\TenantStoreSeeder;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the central database plus two demo tenant stores.
     *
     * Demo owner login: demo@toko.test / password123
     * Demo storefronts: demo.saas-toko-online.test, kopisenja.saas-toko-online.test
     */
    public function run(): void
    {
        $owner = User::firstOrCreate(
            ['email' => 'demo@toko.test'],
            ['name' => 'Pemilik Demo', 'password' => 'password123']
        );

        if ($owner->email_verified_at === null) {
            $owner->forceFill(['email_verified_at' => now()])->save();
        }

        $suffix = config('tenancy.domain_suffix', 'saas-toko-online.test');
        $seeder = app(TenantStoreSeeder::class);

        $this->ensureStore(
            $seeder,
            $suffix,
            subdomain: 'demo',
            attributes: [
                'owner_id' => $owner->id,
                'name' => 'Toko Berkah Nusantara',
                'plan' => 'standard',
                'description' => 'Sembako dan kebutuhan harian keluarga Indonesia',
            ],
            variant: 'berkah'
        );

        $this->ensureStore(
            $seeder,
            $suffix,
            subdomain: 'kopisenja',
            attributes: [
                'owner_id' => $owner->id,
                'name' => 'Kopi Senja',
                'plan' => 'standard',
                'description' => 'Kedai kopi rumahan dari Yogyakarta, biji sangrai segar setiap minggu',
            ],
            variant: 'kopi'
        );
    }

    /**
     * @param  array{owner_id: int, name: string, plan: string, description: string}  $attributes
     */
    private function ensureStore(TenantStoreSeeder $seeder, string $suffix, string $subdomain, array $attributes, string $variant): void
    {
        $domain = $subdomain.'.'.$suffix;

        $tenant = Tenant::query()
            ->whereHas('domains', fn ($query) => $query->where('domain', $domain))
            ->first();

        if ($tenant === null) {
            $tenant = Tenant::create($attributes);
            $tenant->createDomain(['domain' => $domain]);
        }

        $hasSettings = $tenant->run(fn (): bool => StoreSetting::query()->exists());

        if (! $hasSettings) {
            $seeder->seed($tenant, $variant);
        }
    }
}
