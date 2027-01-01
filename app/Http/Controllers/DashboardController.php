<?php

namespace App\Http\Controllers;

use App\Models\Tenant;
use App\Models\Tenant\Order;
use App\Models\Tenant\Product;
use App\Models\Tenant\StoreSetting;
use App\Support\StorePresenter;
use App\Support\StoreTemplate;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response|RedirectResponse
    {
        if ($request->user()?->isAdmin()) {
            return redirect()->route('admin.stores.index');
        }

        $stores = $request->user()->tenants()
            ->with(['domains', 'subscription'])
            ->latest()
            ->get()
            ->map(function (Tenant $tenant): array {
                $details = $tenant->run(fn (): array => [
                    'products' => Product::count(),
                    'orders' => Order::count(),
                    'new_orders' => Order::where('status', 'baru')->count(),
                    'template' => StoreTemplate::normalize(StoreSetting::value('template')),
                ]);

                $templateMeta = StoreTemplate::find($details['template']);

                return [
                    ...StorePresenter::from($tenant),
                    'template' => $templateMeta['key'],
                    'template_name' => $templateMeta['name'],
                    'products_count' => $details['products'],
                    'orders_count' => $details['orders'],
                    'new_orders_count' => $details['new_orders'],
                    'created_at' => $tenant->created_at?->format('d M Y'),
                ];
            })
            ->all();

        return Inertia::render('dashboard', [
            'stores' => $stores,
            'canCreateStore' => count($stores) === 0,
        ]);
    }
}
