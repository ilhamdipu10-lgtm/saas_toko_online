<?php

namespace App\Http\Middleware;

use App\Models\Tenant\StoreSetting;
use App\Support\StoreTemplate;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
                'store_id' => fn () => $request->user() && ! $request->user()->isAdmin()
                    ? $request->user()->tenants()->value('id')
                    : null,
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
            'recaptcha' => [
                'enabled' => (bool) config('services.recaptcha.enabled'),
                'site_key' => config('services.recaptcha.site_key'),
            ],
            'tenantStore' => fn () => $this->tenantStoreProps($request),
            'cartCount' => fn () => $this->cartCount($request),
        ];
    }

    /**
     * Storefront branding for the currently initialized tenant, if any.
     *
     * @return array<string, mixed>|null
     */
    private function tenantStoreProps(Request $request): ?array
    {
        if (! function_exists('tenancy') || ! tenancy()->initialized) {
            return null;
        }

        try {
            $settings = StoreSetting::first();
        } catch (\Throwable) {
            $settings = null;
        }

        return [
            'name' => $settings?->store_name ?? tenant('name') ?? 'Toko',
            'tagline' => $settings?->tagline,
            'description' => $settings?->description,
            'whatsapp' => $settings?->whatsapp,
            'address' => $settings?->address,
            'primary_color' => $settings?->primary_color ?? '#2563EB',
            'template' => StoreTemplate::normalize($settings?->template),
            'plan' => tenant('plan'),
        ];
    }

    private function cartCount(Request $request): int
    {
        if (! function_exists('tenancy') || ! tenancy()->initialized) {
            return 0;
        }

        return (int) collect($request->session()->get('cart', []))->sum(fn ($qty): int => (int) $qty);
    }
}
