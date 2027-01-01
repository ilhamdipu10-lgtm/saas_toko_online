<?php

namespace App\Http\Controllers;

use App\Models\Tenant;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LandingController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $featuredStores = Tenant::query()
            ->with('domains')
            ->latest()
            ->limit(3)
            ->get()
            ->map(fn (Tenant $tenant): array => [
                'name' => $tenant->name,
                'description' => $tenant->description,
                'plan' => $tenant->plan,
                'url' => $tenant->storeUrl(),
            ])
            ->all();

        $demoStore = Tenant::query()
            ->whereHas('domains', fn ($query) => $query->where('domain', 'demo.'.config('tenancy.domain_suffix')))
            ->first();

        return Inertia::render('welcome', [
            'stats' => [
                'stores' => Tenant::count(),
            ],
            'featuredStores' => $featuredStores,
            'demoStoreUrl' => $demoStore?->storeUrl(),
            'hasStore' => $request->user() ? $request->user()->tenants()->exists() : false,
        ]);
    }
}
