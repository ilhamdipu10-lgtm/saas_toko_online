import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowDown,
    Check,
    MessageCircle,
    PackageSearch,
    ShoppingBag,
    Sparkles,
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

function MinimalistProductCard({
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
        <article className="group flex flex-col">
            <Link
                href={`/product/${product.slug}`}
                className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#F4F4F5] dark:bg-[#1C1C21]"
            >
                <ProductImage
                    src={product.image_url}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                {product.badge && (
                    <span
                        className="absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white"
                        style={{ backgroundColor: accent }}
                    >
                        {product.badge}
                    </span>
                )}
                {discount && (
                    <span className="absolute top-3 right-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#DC2626] shadow-xs dark:bg-[#18181B]/95">
                        -{discount}%
                    </span>
                )}
                {outOfStock && (
                    <span className="absolute inset-0 flex items-center justify-center bg-white/80 text-xs font-semibold tracking-wide text-[#52525B] uppercase dark:bg-black/70 dark:text-white">
                        Stok Habis
                    </span>
                )}
            </Link>

            <div className="mt-3.5 flex flex-1 flex-col">
                {product.category && (
                    <span className="text-[11px] font-medium tracking-wider text-[#71717A] uppercase dark:text-[#A1A1AA]">
                        {product.category.name}
                    </span>
                )}
                <Link
                    href={`/product/${product.slug}`}
                    className="mt-1 line-clamp-2 text-sm leading-snug font-semibold text-[#18181B] hover:underline dark:text-[#FAFAFA]"
                >
                    {product.name}
                </Link>

                <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                    <div>
                        <p className="font-display text-base font-bold text-[#18181B] tabular-nums dark:text-white">
                            {formatRupiah(product.price)}
                        </p>
                        {product.compare_at_price &&
                            product.compare_at_price > product.price && (
                                <p className="text-xs text-[#A1A1AA] tabular-nums line-through">
                                    {formatRupiah(product.compare_at_price)}
                                </p>
                            )}
                    </div>

                    <button
                        type="button"
                        disabled={outOfStock || form.processing}
                        onClick={() =>
                            form.post('/cart/add', { preserveScroll: true })
                        }
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
                        style={{ backgroundColor: accent }}
                    >
                        {form.recentlySuccessful ? (
                            <>
                                <Check className="size-3.5" />
                                Masuk
                            </>
                        ) : (
                            <>
                                <ShoppingBag className="size-3.5" />
                                {form.processing ? '…' : 'Beli'}
                            </>
                        )}
                    </button>
                </div>
            </div>
        </article>
    );
}

export function MinimalistHome({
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
    const accent = tenantStore?.primary_color ?? '#18181B';
    const storeName = tenantStore?.name ?? 'Toko Online';
    const waLink = whatsappLink(
        tenantStore?.whatsapp,
        `Halo ${storeName}, saya ingin bertanya tentang koleksi produk Anda.`,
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

    const heading = search
        ? `Pencarian “${search}”`
        : activePromo
          ? 'Koleksi Promo'
          : (currentCategoryName ?? 'Semua Koleksi');

    return (
        <StorefrontLayout>
            <Head title={storeName} />

            {/* Editorial Hero */}
            {!search && !activeCategory && !activePromo && (
                <section className="border-b border-[#E4E4E7] bg-[#FAFAF9] dark:border-[#27272A] dark:bg-[#111113]">
                    <div className="mx-auto flex w-full max-w-6xl flex-col items-center px-4 py-14 text-center sm:px-6 sm:py-20 lg:px-8">
                        <span
                            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-medium tracking-wide"
                            style={{
                                borderColor: `${accent}33`,
                                color: accent,
                            }}
                        >
                            <Sparkles className="size-3.5" />
                            Koleksi Resmi {storeName}
                        </span>
                        <h1 className="mt-5 max-w-3xl font-display text-4xl leading-[1.08] font-extrabold tracking-tight text-balance text-[#18181B] sm:text-5xl dark:text-white">
                            {tenantStore?.tagline ||
                                `Pilihan terkurasi dari ${storeName}`}
                        </h1>
                        {tenantStore?.description && (
                            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#52525B] sm:text-base dark:text-[#A1A1AA]">
                                {tenantStore.description}
                            </p>
                        )}
                        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                            <a
                                href="#katalog-minimalis"
                                className="inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                                style={{ backgroundColor: accent }}
                            >
                                Jelajahi Katalog
                                <ArrowDown className="size-4" />
                            </a>
                            {waLink && (
                                <a
                                    href={waLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex h-11 items-center gap-2 rounded-full border border-[#D4D4D8] bg-white px-6 text-sm font-semibold text-[#18181B] hover:bg-[#F4F4F5] dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-white dark:hover:bg-[#27272A]"
                                >
                                    <MessageCircle className="size-4" />
                                    Tanya Penjual
                                </a>
                            )}
                        </div>
                    </div>
                </section>
            )}

            {/* Catalog Section */}
            <section
                id="katalog-minimalis"
                className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14"
            >
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E4E7] pb-5 dark:border-[#27272A]">
                    <div>
                        <h2 className="font-display text-2xl font-bold tracking-tight text-[#18181B] dark:text-white">
                            {heading}
                        </h2>
                        <p className="mt-1 text-xs text-[#71717A] tabular-nums dark:text-[#A1A1AA]">
                            Menampilkan {products.length} produk tersedia
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href={categoryHref(null, false)}
                            className={cn(
                                'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                                !activeCategory && !activePromo
                                    ? 'border-transparent text-white'
                                    : 'border-[#E4E4E7] text-[#52525B] hover:border-[#A1A1AA] dark:border-[#27272A] dark:text-[#D4D4D8]',
                            )}
                            style={
                                !activeCategory && !activePromo
                                    ? { backgroundColor: accent }
                                    : undefined
                            }
                        >
                            Semua
                        </Link>
                        <Link
                            href={categoryHref(null, true)}
                            className={cn(
                                'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                                activePromo
                                    ? 'border-[#DC2626] bg-[#DC2626] text-white'
                                    : 'border-[#FECACA] text-[#DC2626] hover:bg-[#FEF2F2] dark:border-[#451A1A] dark:text-[#FCA5A5]',
                            )}
                        >
                            Promo
                        </Link>
                        {categories.map((category) => {
                            const active = activeCategory === category.slug;
                            return (
                                <Link
                                    key={category.id}
                                    href={categoryHref(category.slug)}
                                    className={cn(
                                        'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                                        active
                                            ? 'border-transparent text-white'
                                            : 'border-[#E4E4E7] text-[#52525B] hover:border-[#A1A1AA] dark:border-[#27272A] dark:text-[#D4D4D8]',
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

                {products.length === 0 ? (
                    <div className="mt-10 rounded-2xl border border-dashed border-[#D4D4D8] px-6 py-20 text-center dark:border-[#27272A]">
                        <PackageSearch className="mx-auto size-10 text-[#A1A1AA]" />
                        <p className="mt-3 font-display text-lg font-semibold text-[#18181B] dark:text-white">
                            Produk tidak ditemukan
                        </p>
                        <p className="mt-1 text-sm text-[#71717A] dark:text-[#A1A1AA]">
                            Ubah kata kunci atau lihat seluruh koleksi kami.
                        </p>
                        <Link
                            href="/"
                            className="mt-5 inline-flex h-10 items-center rounded-full px-5 text-sm font-semibold text-white"
                            style={{ backgroundColor: accent }}
                        >
                            Lihat Semua Koleksi
                        </Link>
                    </div>
                ) : (
                    <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
                        {products.map((product) => (
                            <MinimalistProductCard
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
