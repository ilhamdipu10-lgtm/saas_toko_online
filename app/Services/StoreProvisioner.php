<?php

namespace App\Services;

use App\Models\Domain;
use App\Models\Tenant;
use App\Models\User;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Support\Str;
use Throwable;

class StoreProvisioner
{
    /**
     * Subdomains that can never be used as a store address.
     *
     * @var array<int, string>
     */
    public const RESERVED_SUBDOMAINS = [
        'www', 'api', 'app', 'admin', 'mail', 'dashboard', 'help',
        'support', 'login', 'register', 'settings', 'static', 'assets',
    ];

    public function __construct(public TenantStoreSeeder $seeder) {}

    public function sanitizeSubdomain(mixed $raw): ?string
    {
        if (! is_string($raw)) {
            return null;
        }

        $lowercased = strtolower($raw);
        $stripped = (string) preg_replace('/[^a-z0-9-]/', '', $lowercased);
        $cleaned = trim($stripped, '-');

        return $cleaned !== '' ? $cleaned : null;
    }

    /**
     * Validation rules for a store subdomain (excluding `required` or `nullable`).
     *
     * @return array<int, ValidationRule|Closure|string>
     */
    public function subdomainRules(): array
    {
        $suffix = (string) config('tenancy.domain_suffix');

        return [
            'string',
            'lowercase',
            'regex:/^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$/',
            function (string $attribute, mixed $value, Closure $fail) use ($suffix): void {
                if (! is_string($value)) {
                    return;
                }

                if (in_array($value, self::RESERVED_SUBDOMAINS, true)) {
                    $fail('Subdomain ini dilindungi. Silakan pilih nama lain.');

                    return;
                }

                $domain = $value.'.'.$suffix;
                if (Domain::where('domain', $domain)->exists()) {
                    $fail('Subdomain ini sudah dipakai toko lain.');
                }
            },
        ];
    }

    public function validateSubdomainAvailability(string $subdomain): ?string
    {
        if (! preg_match('/^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$/', $subdomain)) {
            return 'Subdomain harus 3-32 karakter huruf kecil, angka, atau tanda hubung.';
        }

        if (in_array($subdomain, self::RESERVED_SUBDOMAINS, true)) {
            return 'Subdomain ini dilindungi. Silakan pilih nama lain.';
        }

        $domain = $subdomain.'.'.config('tenancy.domain_suffix');
        if (Domain::where('domain', $domain)->exists()) {
            return 'Subdomain ini sudah dipakai toko lain.';
        }

        return null;
    }

    public function defaultStoreName(string $subdomain): string
    {
        $headline = Str::headline($subdomain);

        return $headline !== '' ? Str::limit($headline, 80, '') : 'Toko Baru';
    }

    /**
     * Create a tenant store, attach its subdomain, and seed its starter catalog.
     *
     * @throws Throwable
     */
    public function provision(
        User $owner,
        string $name,
        string $subdomain,
        string $plan = 'standard',
        ?string $description = null,
    ): Tenant {
        $domain = $subdomain.'.'.config('tenancy.domain_suffix');
        $tenant = null;

        try {
            $tenant = Tenant::create([
                'owner_id' => $owner->id,
                'name' => $name,
                'plan' => $plan,
                'description' => $description,
            ]);

            $tenant->createDomain(['domain' => $domain]);
            $this->seeder->seed($tenant, 'starter');
        } catch (Throwable $e) {
            if (function_exists('tenancy') && tenancy()->initialized) {
                tenancy()->end();
            }

            $tenant?->delete();

            throw $e;
        }

        return $tenant;
    }
}
