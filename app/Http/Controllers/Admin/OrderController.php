<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use App\Models\Tenant\Order;
use App\Models\Tenant\Product;
use App\Support\StorePresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request, string $centralHost, Tenant $tenant): Response
    {
        $orders = $tenant->run(function () use ($request): mixed {
            return Order::query()
                ->withCount('items')
                ->when($request->input('status'), fn ($q, $status) => $q->where('status', $status))
                ->when($request->input('search'), function ($q, $search): void {
                    $q->where(function ($inner) use ($search): void {
                        $inner->where('code', 'like', '%'.$search.'%')
                            ->orWhere('customer_name', 'like', '%'.$search.'%')
                            ->orWhere('customer_phone', 'like', '%'.$search.'%');
                    });
                })
                ->latest()
                ->paginate(12)
                ->withQueryString()
                ->toArray();
        });

        return Inertia::render('store-admin/orders/index', [
            'store' => StorePresenter::from($tenant),
            'orders' => $orders,
            'statuses' => Order::STATUSES,
            'filters' => [
                'search' => $request->input('search', ''),
                'status' => $request->input('status', ''),
            ],
        ]);
    }

    public function show(string $centralHost, Tenant $tenant, int $order): Response
    {
        $data = $tenant->run(fn (): array => [
            'order' => Order::with('items.product')->findOrFail($order)->toArray(),
        ]);

        return Inertia::render('store-admin/orders/show', [
            'store' => StorePresenter::from($tenant),
            'order' => $data['order'],
            'statuses' => Order::STATUSES,
        ]);
    }

    public function updateStatus(Request $request, string $centralHost, Tenant $tenant, int $order): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(Order::STATUSES)],
        ]);

        $tenant->run(function () use ($validated, $order): void {
            $model = Order::with('items')->findOrFail($order);
            $previous = $model->status;
            $next = $validated['status'];

            if ($previous === $next) {
                return;
            }

            if ($next === 'batal' && $previous !== 'batal') {
                foreach ($model->items as $item) {
                    if ($item->product_id !== null) {
                        Product::whereKey($item->product_id)->increment('stock', $item->quantity);
                    }
                }
            }

            if ($previous === 'batal' && $next !== 'batal') {
                foreach ($model->items as $item) {
                    if ($item->product_id !== null) {
                        $product = Product::find($item->product_id);
                        if ($product !== null && $product->stock < $item->quantity) {
                            throw ValidationException::withMessages([
                                'status' => 'Stok produk "'.$product->name.'" tidak mencukupi untuk mengaktifkan kembali pesanan ini.',
                            ]);
                        }
                        $product?->decrement('stock', $item->quantity);
                    }
                }
            }

            $model->update(['status' => $next]);
        });

        return back()->with('success', 'Status pesanan berhasil diperbarui.');
    }
}
