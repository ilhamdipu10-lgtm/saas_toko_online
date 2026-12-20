<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    /**
     * @return array<int, int> product id => quantity
     */
    private function cart(Request $request): array
    {
        return collect($request->session()->get('cart', []))
            ->map(fn ($qty): int => (int) $qty)
            ->filter(fn (int $qty): bool => $qty > 0)
            ->all();
    }

    /**
     * @return array{items: array<int, array<string, mixed>>, total: int}
     */
    private function detailedCart(Request $request): array
    {
        $cart = $this->cart($request);

        if ($cart === []) {
            return ['items' => [], 'total' => 0];
        }

        $products = Product::query()
            ->active()
            ->with('category')
            ->whereIn('id', array_keys($cart))
            ->get()
            ->keyBy('id');

        $items = [];
        $total = 0;

        foreach ($cart as $productId => $quantity) {
            $product = $products->get($productId);

            if ($product === null) {
                continue;
            }

            $subtotal = $product->price * $quantity;
            $total += $subtotal;

            $items[] = [
                'product' => [
                    'id' => $product->id,
                    'name' => $product->name,
                    'slug' => $product->slug,
                    'price' => $product->price,
                    'stock' => $product->stock,
                    'image_url' => $product->image_url,
                    'category' => $product->category ? ['name' => $product->category->name] : null,
                ],
                'quantity' => $quantity,
                'subtotal' => $subtotal,
            ];
        }

        return ['items' => $items, 'total' => $total];
    }

    public function index(Request $request): Response
    {
        $detailed = $this->detailedCart($request);

        return Inertia::render('storefront/cart', [
            'items' => $detailed['items'],
            'total' => $detailed['total'],
        ]);
    }

    public function add(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'quantity' => ['required', 'integer', 'min:1', 'max:999'],
        ]);

        $product = Product::active()->findOrFail($validated['product_id']);
        $cart = $this->cart($request);
        $newQuantity = ($cart[$product->id] ?? 0) + $validated['quantity'];

        if ($newQuantity > $product->stock) {
            throw ValidationException::withMessages([
                'quantity' => 'Stok '.$product->name.' hanya tersisa '.$product->stock.'.',
            ]);
        }

        $cart[$product->id] = $newQuantity;
        $request->session()->put('cart', $cart);

        return back()->with('success', $product->name.' ditambahkan ke keranjang.');
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'quantities' => ['required', 'array'],
            'quantities.*' => ['required', 'integer', 'min:0', 'max:999'],
        ]);

        $cart = $this->cart($request);

        foreach ($validated['quantities'] as $productId => $quantity) {
            $productId = (int) $productId;
            $quantity = (int) $quantity;

            if ($quantity <= 0) {
                unset($cart[$productId]);

                continue;
            }

            $product = Product::active()->find($productId);
            if ($product !== null && $quantity > $product->stock) {
                throw ValidationException::withMessages([
                    'quantities' => 'Stok '.$product->name.' hanya tersisa '.$product->stock.'.',
                ]);
            }

            $cart[$productId] = $quantity;
        }

        $request->session()->put('cart', $cart);

        return back()->with('success', 'Keranjang berhasil diperbarui.');
    }

    public function remove(Request $request, int $product): RedirectResponse
    {
        $cart = $this->cart($request);
        unset($cart[$product]);
        $request->session()->put('cart', $cart);

        return back()->with('success', 'Produk dihapus dari keranjang.');
    }
}
