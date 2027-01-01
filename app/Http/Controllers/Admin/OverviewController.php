<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use App\Models\Tenant\Order;
use App\Models\Tenant\Product;
use App\Models\Tenant\StoreSetting;
use App\Support\StorePresenter;
use App\Support\StoreTemplate;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OverviewController extends Controller
{
    public function __invoke(Request $request, string $centralHost, Tenant $tenant): Response
    {
        $data = $tenant->run(function (): array {
            $recentOrders = Order::query()
                ->latest()
                ->limit(5)
                ->get()
                ->map(fn (Order $order): array => [
                    'id' => $order->id,
                    'code' => $order->code,
                    'customer_name' => $order->customer_name,
                    'total_amount' => $order->total_amount,
                    'status' => $order->status,
                    'created_at' => $order->created_at?->format('d M Y H:i'),
                ])
                ->all();

            $lowStock = Product::query()
                ->active()
                ->where('stock', '<', 5)
                ->orderBy('stock')
                ->limit(5)
                ->get()
                ->map(fn (Product $product): array => [
                    'id' => $product->id,
                    'name' => $product->name,
                    'stock' => $product->stock,
                ])
                ->all();

            $template = StoreTemplate::find(StoreSetting::value('template'));

            return [
                'products_count' => Product::count(),
                'active_products_count' => Product::active()->count(),
                'orders_count' => Order::count(),
                'new_orders_count' => Order::where('status', 'baru')->count(),
                'revenue' => (int) Order::where('status', 'selesai')->sum('total_amount'),
                'recent_orders' => $recentOrders,
                'low_stock_products' => $lowStock,
                'active_template' => $template,
            ];
        });

        return Inertia::render('store-admin/overview', [
            'store' => StorePresenter::from($tenant),
            ...$data,
        ]);
    }
}
