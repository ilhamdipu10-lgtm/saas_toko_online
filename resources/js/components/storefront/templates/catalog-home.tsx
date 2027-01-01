import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    Check,
    Clock,
    MapPin,
    MessageCircle,
    PackageSearch,
    Plus,
    Tag,
} from 'lucide-react';
import { ProductImage } from '@/components/storefront/product-image';
import { StorefrontLayout } from '@/components/storefront/storefront-layout';
import { discountPercent, formatRupiah, whatsappLink } from '@/lib/format';
import { cn } from '@/lib/utils';
import type {
    StoreCategory,
    StoreProduct,
    TenantStoreInfo,
} from '@/types/store';

function CatalogItemRow({
    product,
    accent,
}: {
    product: StoreProduct;
    accent: string;
}) {
    const form = useForm({ product_id: product.id, quantity: 1 });
    const discount = discountPercent(product.price, product.compare_at_price);
    const outOfStock = product.stock <= 0;

    return (
        <article className="flex items-stretch gap-3.5 rounded-2xl border border-[#E7E5E4] bg-white p-3 transition-shadow hover:shadow-sm sm:p-4 dark:border-[#292524] dark:bg-[#1C1917]">
            <Link
                href={`/product/${product.slug}`}
                className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-[#F5F5F4] sm:size-28 dark:bg-[#292524]"
            >
                <ProductImage
                    src={product.image_url}
                    alt={product.name}
                    className="h-full w-full object-cover"
                />
                {discount && (
                    <span className="absolute top-1.5 left-1.5 rounded bg-[#DC2626] px-1.5 py-0.5 text-[10px] font-bold text-white">
                        -{discount}%
                    </span>
                )}
            </Link>

            <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                        {product.category && (
                            <span className="text-[11px] font-medium text-[#78716C] dark:text-[#A8A29E]">
                                {product.category.name}
                            </span>
                        )}
                        {product.badge && (
                            <span
                                className="rounded px-1.5 py-0.5 text-[10px] font-bold text-white"
                                style={{ backgroundColor: accent }}
                            >
                                {product.badge}
                            </span>
                        )}
                    </div>

                    <Link
                        href={`/product/${product.slug}`}
                        className="mt-0.5 line-clamp-1 font-display text-sm font-bold text-[#1C1917] hover:underline sm:text-base dark:text-[#FAFAF9]"
                    >
                        {product.name}
                    </Link>

                    {product.description && (
                        <p className="mt-0.5 line-clamp-2 text-xs text-[#78716C] dark:text-[#A8A29E]">
                            {product.description}
                        </p>
                    )}
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <div className="flex items-baseline gap-2">
                            <span className="font-display text-base font-extrabold text-[#1C1917] tabular-nums dark:text-white">
                                {formatRupiah(product.price)}
                            </span>
                            {product.compare_at_price &&
                                product.compare_at_price > product.price && (
                                    <span className="text-xs text-[#A8A29E] tabular-nums line-through">
                                        {formatRupiah(product.compare_at_price)}
                                    </span>
                                )}
                        </div>
                        <span className="text-[11px] text-[#78716C] dark:text-[#A8A29E]">
                            {outOfStock
                                ? 'Stok habis'
                                : `Stok tersedia: ${product.stock}`}
                        </span>
                    </div>

                    <button
                        type="button"
                        disabled={outOfStock || form.processing}
                        onClick={() =>
                            form.post('/cart/add', { preserveScroll: true })
                        }
                        className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl px-3.5 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
                        style={{ backgroundColor: accent }}
                    >
                        {form.recentlySuccessful ? (
                            <>
                                <Check className="size-3.5" />
                                Masuk
                            </>
                        ) : (
                            <>
                                <Plus className="size-3.5" />
                                {form.processing ? '…' : 'Tambah'}
                            </>
                        )}
                    </button>
                </div>
            </div>
        </article>
    );
}

export function CatalogHome({
    products,
    categories,
    activeCategory,
    activePromo = false,
    search,
}: {
    products: StoreProduct[];
    categories: StoreCategory[];
    activeCategory: string | null;
    activePromo?: boolean;
    search: string;
}) {
    const page = usePage();
    const tenantStore = page.props.tenantStore as TenantStoreInfo | null;
    const accent = tenantStore?.primary_color ?? '#B45309';
    const storeName = tenantStore?.name ?? 'Toko Online';
    const waLink = whatsappLink(
        tenantStore?.whatsapp,
        `Halo ${storeName}, saya ingin pesan produk Anda.`,
    );

    const categoryHref = (slug: string | null, promo = false) => {
        const params = new URLSearchParams();
        if (slug) {
            params.set('category', slug);
        }
        if (promo) {
            params.set('promo', '1');
        }
        if (search) {
            params.set('search', search);
        }
        const query = params.toString();
        return query ? `/?${query}` : '/';
    };

    const currentCategoryName =
        categories.find((cat) => cat.slug === activeCategory)?.name ?? null;

    return (
        <StorefrontLayout>
            <Head title={storeName} />

            {/* Compact Store Identity Header Banner */}
            <section className="border-b border-[#E7E5E4] bg-[#FFFDF9] dark:border-[#292524] dark:bg-[#171412]">
                <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
                    <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[#E7E5E4] bg-white p-5 shadow-xs dark:border-[#292524] dark:bg-[#1C1917]">
                        <div className="min-w-0 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    <Clock className="size-3" />
                                    Siap Terima Pesanan
                                </span>
                                {tenantStore?.address && (
                                    <span className="inline-flex items-center gap-1 text-xs text-[#78716C] dark:text-[#A8A29E]">
                                        <MapPin className="size-3.5" />
                                        {tenantStore.address}
                                    </span>
                                )}
                            </div>
                            <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#1C1917] sm:text-3xl dark:text-white">
                                {storeName}
                            </h1>
                            <p className="max-w-2xl text-sm text-[#57534E] dark:text-[#D6D3D1]">
                                {tenantStore?.tagline ||
                                    tenantStore?.description ||
                                    'Pesan cepat langsung dari katalog, bayar COD atau Transfer dan konfirmasi lewat WhatsApp.'}
                            </p>
                        </div>

                        {waLink && (
                            <a
                                href={waLink}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 text-xs font-bold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
                            >
                                <MessageCircle className="size-4" />
                                Chat WhatsApp
                            </a>
                        )}
                    </div>

                    {/* Category Filter Bar */}
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                        <Link
                            href={categoryHref(null, false)}
                            className={cn(
                                'rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                                !activeCategory && !activePromo
                                    ? 'border-transparent text-white'
                                    : 'border-[#E7E5E4] bg-white text-[#44403C] hover:border-[#A8A29E] dark:border-[#292524] dark:bg-[#1C1917] dark:text-[#D6D3D1]',
                            )}
                            style={
                                !activeCategory && !activePromo
                                    ? { backgroundColor: accent }
                                    : undefined
                            }
                        >
                            Semua Menu
                        </Link>
                        <Link
                            href={categoryHref(null, true)}
                            className={cn(
                                'inline-flex items-center gap-1 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                                activePromo
                                    ? 'border-[#DC2626] bg-[#DC2626] text-white'
                                    : 'border-[#FECACA] bg-[#FEF2F2] text-[#DC2626] dark:border-[#451A1A] dark:bg-[#2E1318] dark:text-[#FCA5A5]',
                            )}
                        >
                            <Tag className="size-3" />
                            Promo
                        </Link>
                        {categories.map((category) => {
                            const active = activeCategory === category.slug;
                            return (
                                <Link
                                    key={category.id}
                                    href={categoryHref(category.slug)}
                                    className={cn(
                                        'rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                                        active
                                            ? 'border-transparent text-white'
                                            : 'border-[#E7E5E4] bg-white text-[#44403C] hover:border-[#A8A29E] dark:border-[#292524] dark:bg-[#1C1917] dark:text-[#D6D3D1]',
                                    )}
                                    style={
                                        active
                                            ? { backgroundColor: accent }
                                            : undefined
                                    }
                                >
                                    {category.name}
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Menu / Catalog List */}
            <section className="mx-auto w-full max-w-5xl px-4 py-7 sm:px-6 lg:px-8">
                <div className="mb-4 flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-extrabold text-[#1C1917] dark:text-white">
                        {search
                            ? `Hasil “${search}”`
                            : activePromo
                              ? 'Menu Promo'
                              : (currentCategoryName ?? 'Daftar Produk')}
                    </h2>
                    <span className="text-xs font-medium text-[#78716C] tabular-nums dark:text-[#A8A29E]">
                        {products.length} item
                    </span>
                </div>

                {products.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#D6D3D1] bg-white px-6 py-16 text-center dark:border-[#292524] dark:bg-[#1C1917]">
                        <PackageSearch className="mx-auto size-10 text-[#A8A29E]" />
                        <p className="mt-3 font-display text-lg font-bold text-[#1C1917] dark:text-white">
                            Belum ada produk yang cocok
                        </p>
                        <Link
                            href="/"
                            className="mt-4 inline-flex h-10 items-center rounded-xl px-5 text-sm font-semibold text-white"
                            style={{ backgroundColor: accent }}
                        >
                            Tampilkan Semua Menu
                        </Link>
                    </div>
                ) : (
                    <div className="grid gap-3.5 md:grid-cols-2">
                        {products.map((product) => (
                            <CatalogItemRow
                                key={product.id}
                                product={product}
                                accent={accent}
                            />
                        ))}
                    </div>
                )}
            </section>
        </StorefrontLayout>
    );
}
