<?php

namespace App\Http\Controllers;

use App\Models\Tenant;
use App\Services\StoreProvisioner;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class StoreController extends Controller
{
    public function create(Request $request, StoreProvisioner $provisioner): Response|RedirectResponse
    {
        if ($request->user()?->isAdmin()) {
            return redirect()->route('admin.stores.index');
        }

        if ($existingStore = $request->user()->tenants()->first()) {
            return redirect()->route('stores.show', $existingStore)
                ->with('error', 'Satu akun hanya dapat memiliki 1 toko.');
        }

        return Inertia::render('stores/create', [
            'suffix' => config('tenancy.domain_suffix'),
            'storesCount' => 0,
            'initialSubdomain' => $provisioner->sanitizeSubdomain($request->query('subdomain')),
            'initialPlan' => 'standard',
        ]);
    }

    public function store(Request $request, StoreProvisioner $provisioner): RedirectResponse
    {
        if ($request->user()?->isAdmin()) {
            return redirect()->route('admin.stores.index');
        }

        if ($existingStore = $request->user()->tenants()->first()) {
            return redirect()->route('stores.show', $existingStore)
                ->with('error', 'Satu akun hanya dapat memiliki 1 toko.');
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'subdomain' => ['required', ...$provisioner->subdomainRules()],
            'plan' => ['nullable', Rule::in(['standard'])],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        try {
            $tenant = $provisioner->provision(
                owner: $request->user(),
                name: $validated['name'],
                subdomain: $validated['subdomain'],
                plan: 'standard',
                description: $validated['description'] ?? null,
            );
        } catch (Throwable $e) {
            report($e);

            return back()
                ->withErrors(['subdomain' => 'Gagal membuat toko. Silakan coba beberapa saat lagi.'])
                ->withInput();
        }

        return redirect()->route('stores.show', $tenant)
            ->with('success', 'Toko "'.$tenant->name.'" berhasil dibuat di '.$tenant->primaryDomain());
    }

    public function destroy(string $centralHost, Tenant $tenant): RedirectResponse
    {
        $name = $tenant->name;
        $tenant->delete();

        return redirect()->route('stores.create')
            ->with('success', 'Toko "'.$name.'" beserta databasenya telah dihapus.');
    }
}
