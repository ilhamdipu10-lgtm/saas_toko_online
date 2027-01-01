<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use App\Models\Tenant\StoreSetting;
use App\Support\StorePresenter;
use App\Support\StoreTemplate;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TemplateController extends Controller
{
    public function index(string $centralHost, Tenant $tenant): Response
    {
        $branding = $tenant->run(function (): array {
            $settings = StoreSetting::first();

            if ($settings === null) {
                return [
                    'template' => StoreTemplate::DEFAULT,
                    'primary_color' => '#0077FF',
                ];
            }

            return [
                'template' => StoreTemplate::normalize($settings->template),
                'primary_color' => $settings->primary_color ?: '#0077FF',
            ];
        });

        return Inertia::render('store-admin/templates', [
            'store' => StorePresenter::from($tenant),
            'templates' => StoreTemplate::all(),
            'currentTemplate' => $branding['template'],
            'primaryColor' => $branding['primary_color'],
        ]);
    }

    public function update(Request $request, string $centralHost, Tenant $tenant): RedirectResponse
    {
        $validated = $request->validate([
            'template' => ['required', 'string', Rule::in(StoreTemplate::keys())],
        ]);

        $tenant->run(function () use ($tenant, $validated): void {
            $settings = StoreSetting::first();

            if ($settings !== null) {
                $settings->update(['template' => $validated['template']]);

                return;
            }

            StoreSetting::create([
                'store_name' => $tenant->name,
                'description' => $tenant->description,
                'primary_color' => '#0077FF',
                'template' => $validated['template'],
            ]);
        });

        $chosen = StoreTemplate::find($validated['template']);

        return back()->with('success', 'Template etalase berhasil diubah ke "'.$chosen['name'].'".');
    }
}
