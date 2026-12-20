<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use App\Models\Tenant\Category;
use App\Support\StorePresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function index(string $centralHost, Tenant $tenant): Response
    {
        $categories = $tenant->run(fn (): mixed => Category::query()
            ->withCount('products')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->toArray());

        return Inertia::render('store-admin/categories/index', [
            'store' => StorePresenter::from($tenant),
            'categories' => $categories,
        ]);
    }

    public function store(Request $request, string $centralHost, Tenant $tenant): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'description' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $tenant->run(function () use ($validated): void {
            $slug = Str::slug($validated['name']);

            if (Category::where('slug', $slug)->exists()) {
                throw ValidationException::withMessages(['name' => 'Kategori dengan nama ini sudah ada.']);
            }

            Category::create([
                'name' => $validated['name'],
                'slug' => $slug,
                'description' => $validated['description'] ?? null,
                'sort_order' => $validated['sort_order'] ?? 0,
            ]);
        });

        return redirect('/stores/'.$tenant->id.'/categories')->with('success', 'Kategori berhasil ditambahkan.');
    }

    public function update(Request $request, string $centralHost, Tenant $tenant, int $category): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'description' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $tenant->run(function () use ($validated, $category): void {
            $model = Category::findOrFail($category);
            $slug = Str::slug($validated['name']);

            if (Category::where('slug', $slug)->whereKeyNot($model->id)->exists()) {
                throw ValidationException::withMessages(['name' => 'Kategori dengan nama ini sudah ada.']);
            }

            $model->update([
                'name' => $validated['name'],
                'slug' => $slug,
                'description' => $validated['description'] ?? null,
                'sort_order' => $validated['sort_order'] ?? 0,
            ]);
        });

        return redirect('/stores/'.$tenant->id.'/categories')->with('success', 'Kategori berhasil diperbarui.');
    }

    public function destroy(string $centralHost, Tenant $tenant, int $category): RedirectResponse
    {
        $tenant->run(fn (): mixed => Category::findOrFail($category)->delete());

        return redirect('/stores/'.$tenant->id.'/categories')->with('success', 'Kategori berhasil dihapus. Produk di dalamnya tidak ikut terhapus.');
    }
}
