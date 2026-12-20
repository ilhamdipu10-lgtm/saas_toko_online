<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Product;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function show(string $product): Response
    {
        $model = Product::query()
            ->active()
            ->with('category')
            ->where('slug', $product)
            ->firstOrFail();

        $related = Product::query()
            ->active()
            ->with('category')
            ->when($model->category_id, fn ($query, $id) => $query->where('category_id', $id))
            ->whereKeyNot($model->id)
            ->latest()
            ->limit(4)
            ->get()
            ->map(fn (Product $item): array => [
                'id' => $item->id,
                'name' => $item->name,
                'slug' => $item->slug,
                'price' => $item->price,
                'compare_at_price' => $item->compare_at_price,
                'stock' => $item->stock,
                'image_url' => $item->image_url,
                'badge' => $item->badge,
                'category' => $item->category ? [
                    'id' => $item->category->id,
                    'name' => $item->category->name,
                    'slug' => $item->category->slug,
                ] : null,
            ])
            ->all();

        return Inertia::render('storefront/product', [
            'product' => [
                'id' => $model->id,
                'name' => $model->name,
                'slug' => $model->slug,
                'description' => $model->description,
                'price' => $model->price,
                'compare_at_price' => $model->compare_at_price,
                'stock' => $model->stock,
                'image_url' => $model->image_url,
                'badge' => $model->badge,
                'category' => $model->category ? [
                    'id' => $model->category->id,
                    'name' => $model->category->name,
                    'slug' => $model->category->slug,
                ] : null,
            ],
            'relatedProducts' => $related,
        ]);
    }
}
