<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use App\Models\Tenant\Category;
use App\Models\Tenant\Product;
use App\Support\StorePresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    /**
     * @return array<string, mixed>
     */
    private function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'category_id' => ['nullable', 'integer'],
            'description' => ['nullable', 'string', 'max:2000'],
            'price' => ['required', 'integer', 'min:0'],
            'compare_at_price' => ['nullable', 'integer', 'min:0'],
            'stock' => ['required', 'integer', 'min:0'],
            'image_url' => ['nullable', 'string', 'max:500'],
            'badge' => ['nullable', 'string', 'max:50'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    private function uniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name) ?: 'produk';
        $slug = $base;
        $counter = 2;

        while (Product::where('slug', $slug)->when($ignoreId, fn ($q) => $q->whereKeyNot($ignoreId))->exists()) {
            $slug = $base.'-'.$counter++;
        }

        return $slug;
    }

    private function assertCategoryExists(?int $categoryId): void
    {
        if ($categoryId !== null && ! Category::whereKey($categoryId)->exists()) {
            throw ValidationException::withMessages(['category_id' => 'Kategori tidak ditemukan.']);
        }
    }

    public function index(Request $request, string $centralHost, Tenant $tenant): Response
    {
        $data = $tenant->run(function () use ($request): array {
            $products = Product::query()
                ->with('category')
                ->when($request->input('search'), fn ($q, $search) => $q->where('name', 'like', '%'.$search.'%'))
                ->when($request->input('category_id'), fn ($q, $id) => $q->where('category_id', $id))
                ->when($request->has('status') && $request->input('status') !== '', fn ($q) => $q->where('is_active', $request->boolean('status')))
                ->latest()
                ->paginate(12)
                ->withQueryString();

            return [
                'products' => $products->toArray(),
                'categories' => Category::orderBy('sort_order')->orderBy('name')->get(['id', 'name', 'slug'])->toArray(),
            ];
        });

        return Inertia::render('store-admin/products/index', [
            'store' => StorePresenter::from($tenant),
            'products' => $data['products'],
            'categories' => $data['categories'],
            'filters' => [
                'search' => $request->input('search', ''),
                'category_id' => $request->input('category_id', ''),
                'status' => $request->input('status', ''),
            ],
        ]);
    }

    public function create(string $centralHost, Tenant $tenant): Response
    {
        $categories = $tenant->run(fn (): mixed => Category::orderBy('sort_order')->orderBy('name')->get(['id', 'name', 'slug'])->toArray());

        return Inertia::render('store-admin/products/form', [
            'store' => StorePresenter::from($tenant),
            'categories' => $categories,
            'product' => null,
        ]);
    }

    public function store(Request $request, string $centralHost, Tenant $tenant): RedirectResponse
    {
        $validated = $request->validate($this->rules());

        $tenant->run(function () use ($validated): void {
            $this->assertCategoryExists($validated['category_id'] ?? null);

            Product::create([
                ...$validated,
                'category_id' => $validated['category_id'] ?? null,
                'compare_at_price' => $validated['compare_at_price'] ?? null,
                'image_url' => $validated['image_url'] ?? null,
                'badge' => $validated['badge'] ?? null,
                'description' => $validated['description'] ?? null,
                'is_active' => $validated['is_active'] ?? true,
                'slug' => $this->uniqueSlug($validated['name']),
            ]);
        });

        return redirect('/stores/'.$tenant->id.'/products')->with('success', 'Produk berhasil ditambahkan.');
    }

    public function edit(string $centralHost, Tenant $tenant, int $product): Response
    {
        $data = $tenant->run(function () use ($product): array {
            return [
                'product' => Product::with('category')->findOrFail($product)->toArray(),
                'categories' => Category::orderBy('sort_order')->orderBy('name')->get(['id', 'name', 'slug'])->toArray(),
            ];
        });

        return Inertia::render('store-admin/products/form', [
            'store' => StorePresenter::from($tenant),
            'categories' => $data['categories'],
            'product' => $data['product'],
        ]);
    }

    public function update(Request $request, string $centralHost, Tenant $tenant, int $product): RedirectResponse
    {
        $validated = $request->validate($this->rules());

        $tenant->run(function () use ($validated, $product): void {
            $this->assertCategoryExists($validated['category_id'] ?? null);

            $model = Product::findOrFail($product);
            $model->update([
                ...$validated,
                'category_id' => $validated['category_id'] ?? null,
                'compare_at_price' => $validated['compare_at_price'] ?? null,
                'image_url' => $validated['image_url'] ?? null,
                'badge' => $validated['badge'] ?? null,
                'description' => $validated['description'] ?? null,
                'is_active' => $validated['is_active'] ?? false,
                'slug' => $this->uniqueSlug($validated['name'], $model->id),
            ]);
        });

        return redirect('/stores/'.$tenant->id.'/products')->with('success', 'Produk berhasil diperbarui.');
    }

    public function destroy(string $centralHost, Tenant $tenant, int $product): RedirectResponse
    {
        $tenant->run(fn (): mixed => Product::findOrFail($product)->delete());

        return redirect('/stores/'.$tenant->id.'/products')->with('success', 'Produk berhasil dihapus.');
    }
}
