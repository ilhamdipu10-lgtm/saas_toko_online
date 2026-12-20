import { Head, Link, usePage } from '@inertiajs/react';
import { PackageSearch } from 'lucide-react';
import { ProductCard } from '@/components/storefront/product-card';
import { StorefrontLayout } from '@/components/storefront/storefront-layout';
import { cn } from '@/lib/utils';
import type { StoreCategory, StoreProduct, TenantStoreInfo } from '@/types/store';

export default function Home() {
    const page = usePage();
    const tenantStore = page.props.tenantStore as TenantStoreInfo | null;
    const products = (page.props.products as StoreProduct[] | undefined) ?? [];
    const categories = (page.props.categories as StoreCategory[] | undefined) ?? [];
    const activeCategory = page.props.activeCategory as string | null;
    const search = (page.props.search as string | undefined) ?? '';

    const accent = tenantStore?.primary_color ?? '#2563EB';

    const categoryHref = (slug: string | null) => {
        const params = new URLSearchParams();
        if (slug) params.set('category', slug);
        if (search.trim()) params.set('search', search.trim());
        const query = params.toString();
        return query ? `/?${query}` : '/';
    };

    return (
        <StorefrontLayout>
            <Head title={tenantStore ? `${tenantStore.name} — ${tenantStore.tagline ?? 'Toko Online'}` : 'Toko Online'} />

            <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
                {/* Store hero */}
                <section className="border-b border-slate-200 py-10 sm:py-14">
                    <div className="max-w-2xl">
                        <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                            {tenantStore?.name ?? 'Selamat datang'}
                        </h1>
                        {tenantStore?.tagline && (
                            <p className="mt-3 text-lg" style={{ color: accent }}>
                                {tenantStore.tagline}
                            </p>
                        )}
                        {tenantStore?.description && (
                            <p className="mt-3 leading-relaxed text-slate-600">
                                {tenantStore.description}
                            </p>
                        )}
                    </div>
                </section>

                {/* Category filter */}
                {categories.length > 0 && (
                    <nav
                        className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 py-5 sm:mx-0 sm:px-0"
                        aria-label="Kategori produk"
                    >
                        <Link
                            href={categoryHref(null)}
                            className={cn(
                                'shrink-0 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors',
                                !activeCategory
                                    ? 'text-white'
                                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-slate-300',
                            )}
                            style={!activeCategory ? { backgroundColor: accent } : undefined}
                        >
                            Semua Produk
                        </Link>
                        {categories.map((category) => {
                            const active = activeCategory === category.slug;
                            return (
                                <Link
                                    key={category.id}
                                    href={categoryHref(category.slug)}
                                    className={cn(
                                        'shrink-0 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors',
                                        active
                                            ? 'text-white'
                                            : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-slate-300',
                                    )}
                                    style={active ? { backgroundColor: accent } : undefined}
                                >
                                    {category.name}
                                </Link>
                            );
                        })}
                    </nav>
                )}

                {/* Search context */}
                {search.trim() && (
                    <p className="pb-2 text-sm text-slate-500">
                        Hasil pencarian untuk “<span className="font-medium">{search}</span>” —{' '}
                        <Link href={categoryHref(activeCategory)} className="text-blue-700 hover:underline">
                            hapus pencarian
                        </Link>
                    </p>
                )}

                {/* Product grid */}
                <section className="pb-16">
                    {products.length === 0 ? (
                        <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
                            <span className="flex size-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                <PackageSearch className="size-7" />
                            </span>
                            <h2 className="mt-4 text-lg font-semibold">
                                Tidak ada produk ditemukan
                            </h2>
                            <p className="mt-1 max-w-md text-sm text-slate-500">
                                Coba kata kunci lain atau lihat semua kategori. Penjual mungkin
                                sedang memperbarui katalognya.
                            </p>
                            <Link
                                href="/"
                                className="mt-5 inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-white"
                                style={{ backgroundColor: accent }}
                            >
                                Lihat Semua Produk
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
                            {products.map((product) => (
                                <ProductCard key={product.id} product={product} accentColor={accent} />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </StorefrontLayout>
    );
}
