import { Head, Link, router, usePage } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ProductImage } from '@/components/storefront/product-image';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatRupiah } from '@/lib/format';
import type { ManagedStore, Paginated, StoreCategory, StoreProduct } from '@/types/store';

type Filters = { search: string; category_id: string; status: string };

const selectClassName =
    'h-10 rounded-md border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500';

export default function ProductsIndex() {
    const page = usePage();
    const store = page.props.store as ManagedStore;
    const products = page.props.products as Paginated<StoreProduct>;
    const categories = (page.props.categories as StoreCategory[] | undefined) ?? [];
    const initialFilters = (page.props.filters as Filters | undefined) ?? {
        search: '',
        category_id: '',
        status: '',
    };

    const [search, setSearch] = useState(initialFilters.search);
    const [categoryId, setCategoryId] = useState(initialFilters.category_id);
    const [status, setStatus] = useState(initialFilters.status);

    const applyFilters = (next: Filters) => {
        const params: Record<string, string> = {};
        if (next.search.trim()) params.search = next.search.trim();
        if (next.category_id) params.category_id = next.category_id;
        if (next.status !== '') params.status = next.status;

        router.get(`/stores/${store.id}/products`, params, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        applyFilters({ search, category_id: categoryId, status });
    };

    const deleteProduct = (product: StoreProduct) => {
        if (window.confirm(`Hapus produk "${product.name}"? Tindakan ini tidak bisa dibatalkan.`)) {
            router.delete(`/stores/${store.id}/products/${product.id}`, { preserveScroll: true });
        }
    };

    const hasFilters = Boolean(initialFilters.search || initialFilters.category_id || initialFilters.status !== '');

    return (
        <>
            <Head title="Produk — Kelola Toko" />
            <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Produk</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            {products.total} produk di toko {store.name}
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={`/stores/${store.id}/products/create`}>
                            <Plus className="size-4" />
                            Tambah Produk
                        </Link>
                    </Button>
                </div>

                <form
                    onSubmit={submitSearch}
                    className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row"
                >
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Cari nama produk…"
                            className="pl-9"
                        />
                    </div>
                    <select
                        value={categoryId}
                        onChange={(event) => {
                            setCategoryId(event.target.value);
                            applyFilters({
                                search,
                                category_id: event.target.value,
                                status,
                            });
                        }}
                        className={selectClassName}
                        aria-label="Filter kategori"
                    >
                        <option value="">Semua Kategori</option>
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                    <select
                        value={status}
                        onChange={(event) => {
                            setStatus(event.target.value);
                            applyFilters({ search, category_id: categoryId, status: event.target.value });
                        }}
                        className={selectClassName}
                        aria-label="Filter status"
                    >
                        <option value="">Semua Status</option>
                        <option value="1">Aktif</option>
                        <option value="0">Nonaktif</option>
                    </select>
                    <Button type="submit" variant="outline">
                        Terapkan
                    </Button>
                    {hasFilters && (
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => {
                                setSearch('');
                                setCategoryId('');
                                setStatus('');
                                router.get(`/stores/${store.id}/products`);
                            }}
                        >
                            Reset
                        </Button>
                    )}
                </form>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[720px] text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
                                    <th className="px-5 py-3 font-medium">Produk</th>
                                    <th className="px-4 py-3 font-medium">Kategori</th>
                                    <th className="px-4 py-3 font-medium">Harga</th>
                                    <th className="px-4 py-3 font-medium">Stok</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 text-right font-medium">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {products.data.map((product) => (
                                    <tr key={product.id} className="align-middle">
                                        <td className="px-5 py-3">
                                            <div className="flex items-center gap-3">
                                                <ProductImage
                                                    src={product.image_url}
                                                    alt={product.name}
                                                    className="size-11 shrink-0 rounded-lg object-cover"
                                                />
                                                <div className="min-w-0">
                                                    <p className="truncate font-medium">
                                                        {product.name}
                                                    </p>
                                                    <p className="truncate text-xs text-slate-400">
                                                        /product/{product.slug}
                                                    </p>
                                                    {product.badge && (
                                                        <Badge
                                                            variant="secondary"
                                                            className="mt-1 text-[10px]"
                                                        >
                                                            {product.badge}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-slate-600">
                                            {product.category?.name ?? '—'}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <span className="font-medium">
                                                {formatRupiah(product.price)}
                                            </span>
                                            {product.compare_at_price != null &&
                                                product.compare_at_price > product.price && (
                                                    <span className="block text-xs text-slate-400 line-through">
                                                        {formatRupiah(product.compare_at_price)}
                                                    </span>
                                                )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={`font-medium ${product.stock < 5 ? 'text-red-600' : 'text-slate-700'}`}
                                            >
                                                {product.stock}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            {product.is_active ? (
                                                <Badge className="border-0 bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
                                                    Aktif
                                                </Badge>
                                            ) : (
                                                <Badge variant="secondary">Nonaktif</Badge>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-1">
                                                <Button variant="ghost" size="icon" asChild>
                                                    <Link
                                                        href={`/stores/${store.id}/products/${product.id}/edit`}
                                                        aria-label={`Edit ${product.name}`}
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Link>
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => deleteProduct(product)}
                                                    aria-label={`Hapus ${product.name}`}
                                                    className="text-red-600 hover:text-red-700"
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {products.data.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="px-5 py-14 text-center text-slate-500">
                                            {hasFilters
                                                ? 'Tidak ada produk yang cocok dengan filter. Coba reset filter.'
                                                : 'Belum ada produk. Klik "Tambah Produk" untuk memulai.'}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {products.last_page > 1 && (
                        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 px-5 py-3.5">
                            {products.links.map((link, index) =>
                                link.url ? (
                                    <Link
                                        key={index}
                                        href={link.url}
                                        className={`rounded-md border px-3 py-1.5 text-sm ${
                                            link.active
                                                ? 'border-blue-600 bg-blue-600 text-white'
                                                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                        }`}
                                    >
                                        {link.label}
                                    </Link>
                                ) : (
                                    <span
                                        key={index}
                                        className="rounded-md border border-slate-100 px-3 py-1.5 text-sm text-slate-300"
                                    >
                                        {link.label}
                                    </span>
                                ),
                            )}
                            <span className="ml-auto text-xs text-slate-400">
                                Halaman {products.current_page} dari {products.last_page}
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
