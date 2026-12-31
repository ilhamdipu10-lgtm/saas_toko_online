<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Category;
use App\Models\Tenant\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $search = $request->input('search');
        $categorySlug = $request->input('category');
        $promoOnly = $request->boolean('promo');

        $products = Product::query()
            ->active()
            ->with('category')
            ->when($search, fn ($query, $term) => $query->where(fn ($inner) => $inner
                ->where('name', 'like', '%'.$term.'%')
                ->orWhere('description', 'like', '%'.$term.'%')))
            ->when($categorySlug, fn ($query, $slug) => $query->whereHas(
                'category',
                fn ($inner) => $inner->where('slug', $slug)
            ))
            ->when($promoOnly, fn ($query) => $query->whereNotNull('compare_at_price')
                ->whereColumn('compare_at_price', '>', 'price'))
            ->latest()
            ->get()
            ->map(fn (Product $product): array => $this->present($product))
            ->all();

        $categories = Category::query()
            ->withCount(['products' => fn ($query) => $query->active()])
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get(['id', 'name', 'slug'])
            ->map(fn (Category $category): array => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'products_count' => $category->products_count ?? 0,
            ])
            ->all();

        return Inertia::render('storefront/home', [
            'products' => $products,
            'categories' => $categories,
            'activeCategory' => $categorySlug,
            'activePromo' => $promoOnly,
            'search' => $search ?? '',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function present(Product $product): array
    {
        return [
            'id' => $product->id,
            'name' => $product->name,
            'slug' => $product->slug,
            'description' => $product->description,
            'price' => $product->price,
            'compare_at_price' => $product->compare_at_price,
            'stock' => $product->stock,
            'image_url' => $product->image_url,
            'badge' => $product->badge,
            'category' => $product->category ? [
                'id' => $product->category->id,
                'name' => $product->category->name,
                'slug' => $product->category->slug,
            ] : null,
        ];
    }
}
