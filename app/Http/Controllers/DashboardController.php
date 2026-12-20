<?php

namespace App\Http\Controllers;

use App\Models\Tenant;
use App\Models\Tenant\Order;
use App\Models\Tenant\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $stores = $request->user()->tenants()
            ->with('domains')
            ->latest()
            ->get()
            ->map(function (Tenant $tenant): array {
                $counts = $tenant->run(fn (): array => [
                    'products' => Product::count(),
                    'orders' => Order::count(),
                    'new_orders' => Order::where('status', 'baru')->count(),
                ]);

                return [
                    'id' => $tenant->id,
                    'name' => $tenant->name,
                    'plan' => $tenant->plan,
                    'description' => $tenant->description,
                    'url' => $tenant->storeUrl(),
                    'domain' => $tenant->primaryDomain(),
                    'products_count' => $counts['products'],
                    'orders_count' => $counts['orders'],
                    'new_orders_count' => $counts['new_orders'],
                    'created_at' => $tenant->created_at?->format('d M Y'),
                ];
            })
            ->all();

        return Inertia::render('dashboard', [
            'stores' => $stores,
        ]);
    }
}
