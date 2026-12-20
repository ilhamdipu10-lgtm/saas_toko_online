<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Order;
use App\Models\Tenant\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'customer_name' => ['required', 'string', 'max:100'],
            'customer_phone' => ['required', 'string', 'max:30', 'regex:/^[0-9+ ]+$/'],
            'customer_address' => ['required', 'string', 'max:1000'],
            'payment_method' => ['required', Rule::in(['cod', 'transfer'])],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $cart = collect($request->session()->get('cart', []))
            ->map(fn ($qty): int => (int) $qty)
            ->filter(fn (int $qty): bool => $qty > 0);

        if ($cart->isEmpty()) {
            return redirect('/cart')->with('error', 'Keranjang Anda masih kosong.');
        }

        $order = DB::transaction(function () use ($cart, $validated): Order {
            $products = Product::query()
                ->active()
                ->whereIn('id', $cart->keys())
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $total = 0;

            foreach ($cart as $productId => $quantity) {
                $product = $products->get($productId);

                if ($product === null) {
                    throw ValidationException::withMessages([
                        'cart' => 'Salah satu produk di keranjang sudah tidak tersedia.',
                    ]);
                }

                if ($quantity > $product->stock) {
                    throw ValidationException::withMessages([
                        'cart' => 'Stok '.$product->name.' tidak mencukupi (tersisa '.$product->stock.').',
                    ]);
                }

                $total += $product->price * $quantity;
            }

            do {
                $code = 'INV-'.now()->format('Ymd').'-'.Str::upper(Str::random(6));
            } while (Order::where('code', $code)->exists());

            $order = Order::create([
                ...$validated,
                'notes' => $validated['notes'] ?? null,
                'code' => $code,
                'total_amount' => $total,
                'status' => 'baru',
            ]);

            foreach ($cart as $productId => $quantity) {
                $product = $products->get($productId);
                $order->items()->create([
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'price' => $product->price,
                    'quantity' => $quantity,
                    'subtotal' => $product->price * $quantity,
                ]);
                $product->decrement('stock', $quantity);
            }

            return $order;
        });

        $request->session()->forget('cart');

        return redirect('/checkout/success/'.$order->code)
            ->with('success', 'Pesanan '.$order->code.' berhasil dibuat.');
    }

    public function success(string $order): Response
    {
        $model = Order::with('items')->where('code', $order)->firstOrFail();

        return Inertia::render('storefront/success', [
            'order' => [
                'code' => $model->code,
                'customer_name' => $model->customer_name,
                'customer_phone' => $model->customer_phone,
                'customer_address' => $model->customer_address,
                'payment_method' => $model->payment_method,
                'total_amount' => $model->total_amount,
                'status' => $model->status,
                'created_at' => $model->created_at?->format('d M Y H:i'),
                'items' => $model->items->map(fn ($item): array => [
                    'id' => $item->id,
                    'product_name' => $item->product_name,
                    'price' => $item->price,
                    'quantity' => $item->quantity,
                    'subtotal' => $item->subtotal,
                ])->all(),
            ],
        ]);
    }
}
