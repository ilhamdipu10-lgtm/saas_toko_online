<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use App\Models\Tenant\StoreSetting;
use App\Support\StorePresenter;
use App\Support\StoreTemplate;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    public function edit(string $centralHost, Tenant $tenant): Response
    {
        $settings = $tenant->run(fn (): mixed => StoreSetting::first()?->toArray());

        return Inertia::render('store-admin/settings', [
            'store' => StorePresenter::from($tenant),
            'settings' => $settings ?? [
                'store_name' => $tenant->name,
                'tagline' => null,
                'description' => $tenant->description,
                'whatsapp' => null,
                'address' => null,
                'primary_color' => '#2563EB',
                'template' => StoreTemplate::DEFAULT,
            ],
            'activeTemplate' => StoreTemplate::find($settings['template'] ?? null),
        ]);
    }

    public function update(Request $request, string $centralHost, Tenant $tenant): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'description' => ['nullable', 'string', 'max:500'],
            'tagline' => ['nullable', 'string', 'max:120'],
            'whatsapp' => ['nullable', 'string', 'max:30', 'regex:/^[0-9+ ]+$/'],
            'address' => ['nullable', 'string', 'max:255'],
            'primary_color' => ['required', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
        ]);

        $tenant->forceFill([
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
        ])->save();

        $tenant->run(function () use ($validated): void {
            $attributes = [
                'store_name' => $validated['name'],
                'tagline' => $validated['tagline'] ?? null,
                'description' => $validated['description'] ?? null,
                'whatsapp' => $validated['whatsapp'] ?? null,
                'address' => $validated['address'] ?? null,
                'primary_color' => $validated['primary_color'],
            ];

            $settings = StoreSetting::first();
            $settings ? $settings->update($attributes) : StoreSetting::create($attributes);
        });

        return back()->with('success', 'Pengaturan toko berhasil disimpan.');
    }
}
