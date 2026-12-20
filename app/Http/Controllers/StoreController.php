<?php

namespace App\Http\Controllers;

use App\Models\Domain;
use App\Models\Tenant;
use App\Services\TenantStoreSeeder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class StoreController extends Controller
{
    /**
     * Subdomains that can never be used as a store address.
     *
     * @var array<int, string>
     */
    private const RESERVED_SUBDOMAINS = [
        'www', 'api', 'app', 'admin', 'mail', 'dashboard', 'help',
        'support', 'login', 'register', 'settings', 'static', 'assets',
    ];

    public function create(Request $request): Response
    {
        return Inertia::render('stores/create', [
            'suffix' => config('tenancy.domain_suffix'),
            'storesCount' => $request->user()->tenants()->count(),
        ]);
    }

    public function store(Request $request, TenantStoreSeeder $seeder): RedirectResponse
    {
        $suffix = config('tenancy.domain_suffix');

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'subdomain' => [
                'required',
                'string',
                'lowercase',
                'regex:/^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$/',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if (in_array($value, self::RESERVED_SUBDOMAINS, true)) {
                        $fail('Subdomain ini dilindungi. Silakan pilih nama lain.');
                    }
                },
            ],
            'plan' => ['required', Rule::in(['starter', 'pro', 'business'])],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        // The unique rule above compares against the composed host; build it explicitly.
        $domain = $validated['subdomain'].'.'.$suffix;
        if (Domain::where('domain', $domain)->exists()) {
            return back()->withErrors(['subdomain' => 'Subdomain ini sudah dipakai toko lain.'])->withInput();
        }

        $tenant = null;

        try {
            $tenant = Tenant::create([
                'owner_id' => $request->user()->id,
                'name' => $validated['name'],
                'plan' => $validated['plan'],
                'description' => $validated['description'] ?? null,
            ]);

            $tenant->createDomain(['domain' => $domain]);
            $seeder->seed($tenant, 'starter');
        } catch (Throwable $e) {
            $tenant?->delete();

            return back()->withErrors(['subdomain' => 'Gagal membuat toko: '.$e->getMessage()])->withInput();
        }

        return redirect()->route('dashboard')
            ->with('success', 'Toko "'.$tenant->name.'" berhasil dibuat di '.$domain);
    }

    public function destroy(string $centralHost, Tenant $tenant): RedirectResponse
    {
        $name = $tenant->name;
        $tenant->delete();

        return redirect()->route('dashboard')
            ->with('success', 'Toko "'.$name.'" beserta databasenya telah dihapus.');
    }
}
