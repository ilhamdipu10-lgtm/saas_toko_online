import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    Banknote,
    Check,
    MapPin,
    MessageCircle,
    PackageSearch,
    ShoppingCart,
} from 'lucide-react';
import { ProductCard } from '@/components/storefront/product-card';
import { ProductImage } from '@/components/storefront/product-image';
import { StorefrontLayout } from '@/components/storefront/storefront-layout';
import { discountPercent, formatRupiah, whatsappLink } from '@/lib/format';
import { cn } from '@/lib/utils';
import type {
    StoreCategory,
    StoreProduct,
    TenantStoreInfo,
} from '@/types/store';

function SpotlightProductCard({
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
        <article className="grid w-full overflow-hidden rounded-2xl border border-[#D8CFC0] bg-white shadow-[0_24px_48px_-20px_rgba(24,20,17,0.16)] sm:grid-cols-[1.02fr_0.98fr] dark:border-[#362E27] dark:bg-[#211C18] dark:shadow-[0_24px_48px_-20px_rgba(0,0,0,0.6)]">
            <Link
                href={`/product/${product.slug}`}
                className="relative block bg-[#EFE7D8] dark:bg-[#191512]"
            >
                <ProductImage
                    src={product.image_url}
                    alt={product.name}
                    className="aspect-[4/3] h-full w-full object-cover sm:aspect-auto sm:min-h-[270px]"
                />
                {discount && (
                    <span className="absolute top-3 right-3 rounded-full bg-[#9A3412] px-2.5 py-0.5 text-xs font-bold text-white tabular-nums shadow-xs">
                        -{discount}%
                    </span>
                )}
                {outOfStock && (
                    <span className="absolute inset-0 flex items-center justify-center bg-[#FBF8F3]/80 text-sm font-semibold text-[#4E453D] dark:bg-[#120F0D]/80 dark:text-[#D8CFC0]">
                        Stok Habis
                    </span>
                )}
            </Link>

            <div className="flex flex-col justify-between gap-4 p-5 sm:p-6">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <span
                            className="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold text-white"
                            style={{ backgroundColor: accent }}
                        >
                            {product.badge ?? 'Produk Pilihan'}
                        </span>
                        {product.category && (
                            <span className="text-xs font-medium text-[#6B5F53] dark:text-[#A3988D]">
                                {product.category.name}
                            </span>
                        )}
                    </div>

                    <Link
                        href={`/product/${product.slug}`}
                        className="mt-3 block font-display text-xl leading-snug font-bold text-[#181411] hover:underline sm:text-2xl dark:text-[#FBF8F3]"
                    >
                        {product.name}
                    </Link>

                    {product.description && (
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#5C5248] dark:text-[#B5AAA0]">
                            {product.description}
                        </p>
                    )}
                </div>

                <div className="border-t border-dashed border-[#E5DDD0] pt-4 dark:border-[#362E27]">
                    {product.compare_at_price &&
                        product.compare_at_price > product.price && (
                            <span className="block text-xs text-[#8B7F73] tabular-nums line-through">
                                {formatRupiah(product.compare_at_price)}
                            </span>
                        )}
                    <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display text-2xl font-extrabold text-[#181411] tabular-nums dark:text-[#FBF8F3]">
                            {formatRupiah(product.price)}
                        </span>
                        <span className="text-xs font-medium text-[#6B5F53] tabular-nums dark:text-[#A3988D]">
                            {outOfStock
                                ? 'Stok habis'
                                : product.stock < 5
                                  ? `Sisa ${product.stock}`
                                  : `Stok ${product.stock}`}
                        </span>
                    </div>

                    <button
                        type="button"
                        disabled={outOfStock || form.processing}
                        onClick={() =>
                            form.post('/cart/add', { preserveScroll: true })
                        }
                        className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
                        style={{ backgroundColor: accent }}
                    >
                        {form.recentlySuccessful ? (
                            <>
                                <Check className="size-4" />
                                Masuk Keranjang
                            </>
                        ) : (
                            <>
                                <ShoppingCart className="size-4" />
                                {form.processing
                                    ? 'Menambahkan…'
                                    : 'Tambah ke Keranjang'}
                            </>
                        )}
                    </button>
                </div>
            </div>
        </article>
    );
}

export default function Home() {
    const page = usePage();
    const tenantStore = page.props.tenantStore as TenantStoreInfo | null;
    const products = (page.props.products as StoreProduct[] | undefined) ?? [];
    const categories =
        (page.props.categories as StoreCategory[] | undefined) ?? [];
    const activeCategory = page.props.activeCategory as string | null;
    const search = (page.props.search as string | undefined) ?? '';

    const accent = tenantStore?.primary_color ?? '#0F766E';
    const waLink = whatsappLink(
        tenantStore?.whatsapp,
        `Halo ${tenantStore?.name ?? 'toko'}, saya ingin bertanya tentang produk Anda.`,
    );

    const categoryHref = (slug: string | null) => {
        const params = new URLSearchParams();
        if (slug) {
            params.set('category', slug);
        }
        if (search.trim()) {
            params.set('search', search.trim());
        }
        const query = params.toString();

        return query ? `/?${query}` : '/';
    };

    const spotlightProduct =
        products.find(
            (item) =>
                item.stock > 0 &&
                (Boolean(item.badge) ||
                    Boolean(
                        item.compare_at_price &&
                        item.compare_at_price > item.price,
                    )),
        ) ??
        products.find((item) => item.stock > 0) ??
        products[0] ??
        null;

    const activeCategoryObj = categories.find(
        (cat) => cat.slug === activeCategory,
    );

    return (
        <StorefrontLayout>
            <Head
                title={
                    tenantStore
                        ? `${tenantStore.name} — ${tenantStore.tagline ?? 'Toko Online'}`
                        : 'Toko Online'
                }
            />

            {/* Opening Split Counter Fascia + Lookbook Spotlight */}
            <section className="border-b border-[#E5DDD0] dark:border-[#2E2722]">
                <div className="mx-auto grid w-full max-w-7xl lg:grid-cols-[1.05fr_0.95fr]">
                    {/* Left Store Identity Pane */}
                    <div className="flex flex-col justify-between px-4 py-10 sm:px-6 lg:border-r lg:border-[#E5DDD0] lg:px-10 lg:py-12 dark:lg:border-[#2E2722]">
                        <div>
                            <h1 className="font-display text-4xl leading-[1.04] font-extrabold tracking-[-0.03em] text-balance text-[#181411] sm:text-5xl dark:text-[#FBF8F3]">
                                {tenantStore?.name ?? 'Selamat datang'}
                            </h1>
                            {tenantStore?.tagline && (
                                <p
                                    className="mt-3.5 text-lg font-semibold sm:text-xl"
                                    style={{ color: accent }}
                                >
                                    {tenantStore.tagline}
                                </p>
                            )}
                            {tenantStore?.description && (
                                <p className="mt-3.5 max-w-[54ch] text-base leading-relaxed text-[#4E453D] dark:text-[#C9BEB4]">
                                    {tenantStore.description}
                                </p>
                            )}
                        </div>

                        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-dashed border-[#D8CFC0] pt-5 text-xs text-[#5C5248] sm:text-sm dark:border-[#362E27] dark:text-[#B5AAA0]">
                            {tenantStore?.address && (
                                <span className="inline-flex items-center gap-1.5">
                                    <MapPin className="size-4 shrink-0" />
                                    {tenantStore.address}
                                </span>
                            )}
                            {waLink && tenantStore?.whatsapp && (
                                <a
                                    href={waLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 font-semibold text-[#181411] hover:underline dark:text-[#FBF8F3]"
                                >
                                    <MessageCircle className="size-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" />
                                    WhatsApp {tenantStore.whatsapp}
                                </a>
                            )}
                            <span className="inline-flex items-center gap-1.5">
                                <Banknote className="size-4 shrink-0" />
                                COD &amp; Transfer Bank
                            </span>
                        </div>
                    </div>

                    {/* Right Spotlight Tray */}
                    <div className="flex items-center justify-center bg-[#F4EDE2] px-4 py-8 sm:px-6 lg:px-10 lg:py-10 dark:bg-[#1A1613]">
                        {spotlightProduct ? (
                            <SpotlightProductCard
                                product={spotlightProduct}
                                accent={accent}
                            />
                        ) : (
                            <div className="w-full rounded-2xl border border-dashed border-[#C7BCAE] bg-[#FBF8F3] px-6 py-12 text-center dark:border-[#362E27] dark:bg-[#120F0D]">
                                <PackageSearch className="mx-auto size-8 text-[#7C7166]" />
                                <p className="mt-3 font-display text-lg font-bold text-[#181411] dark:text-[#FBF8F3]">
                                    Katalog belum tersedia untuk filter ini
                                </p>
                                <p className="mt-1 text-sm text-[#5C5248] dark:text-[#B5AAA0]">
                                    Coba pilih kategori lain atau reset
                                    pencarianmu.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* Category Filter Rail */}
            {categories.length > 0 && (
                <div className="border-b border-[#E5DDD0] bg-[#FBF8F3] dark:border-[#2E2722] dark:bg-[#120F0D]">
                    <nav
                        className="mx-auto flex w-full max-w-7xl flex-wrap gap-2 px-4 py-4 sm:px-6 lg:px-10"
                        aria-label="Kategori produk"
                    >
                        <Link
                            href={categoryHref(null)}
                            className={cn(
                                'shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:px-4 sm:py-2 sm:text-sm',
                                !activeCategory
                                    ? 'border-[#181411] bg-[#181411] text-[#FBF8F3] dark:border-[#FBF8F3] dark:bg-[#FBF8F3] dark:text-[#181411]'
                                    : 'border-[#D8CFC0] bg-white text-[#4E453D] hover:border-[#181411] dark:border-[#362E27] dark:bg-[#211C18] dark:text-[#C9BEB4] dark:hover:border-[#FBF8F3]',
                            )}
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
                                        'shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:px-4 sm:py-2 sm:text-sm',
                                        active
                                            ? 'border-[#181411] bg-[#181411] text-[#FBF8F3] dark:border-[#FBF8F3] dark:bg-[#FBF8F3] dark:text-[#181411]'
                                            : 'border-[#D8CFC0] bg-white text-[#4E453D] hover:border-[#181411] dark:border-[#362E27] dark:bg-[#211C18] dark:text-[#C9BEB4] dark:hover:border-[#FBF8F3]',
                                    )}
                                >
                                    {category.name}
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            )}

            {/* Main Product Catalog Board */}
            <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
                <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3 border-b border-dashed border-[#D8CFC0] pb-4 dark:border-[#362E27]">
                    <div>
                        <h2 className="font-display text-2xl font-bold tracking-tight text-[#181411] dark:text-[#FBF8F3]">
                            {activeCategoryObj
                                ? activeCategoryObj.name
                                : 'Katalog Produk'}
                        </h2>
                        {search.trim() && (
                            <p className="mt-1 text-sm text-[#5C5248] dark:text-[#B5AAA0]">
                                Hasil pencarian untuk “
                                <span className="font-semibold text-[#181411] dark:text-[#FBF8F3]">
                                    {search}
                                </span>
                                ” —{' '}
                                <Link
                                    href={categoryHref(activeCategory)}
                                    className="font-semibold underline underline-offset-4"
                                    style={{ color: accent }}
                                >
                                    hapus pencarian
                                </Link>
                            </p>
                        )}
                    </div>

                    <span className="text-sm font-medium text-[#6B5F53] tabular-nums dark:text-[#A3988D]">
                        {products.length} produk tersedia
                    </span>
                </div>

                {products.length === 0 ? (
                    <div className="flex flex-col items-center rounded-2xl border border-dashed border-[#C7BCAE] bg-white px-6 py-20 text-center dark:border-[#362E27] dark:bg-[#211C18]">
                        <span className="flex size-14 items-center justify-center rounded-full bg-[#F4EDE2] text-[#6B5F53] dark:bg-[#191512] dark:text-[#A3988D]">
                            <PackageSearch className="size-7" />
                        </span>
                        <h3 className="mt-4 font-display text-xl font-bold text-[#181411] dark:text-[#FBF8F3]">
                            Tidak ada produk ditemukan
                        </h3>
                        <p className="mt-1.5 max-w-md text-sm text-[#5C5248] dark:text-[#B5AAA0]">
                            Coba kata kunci lain atau lihat semua kategori.
                            Penjual mungkin sedang memperbarui katalognya.
                        </p>
                        <Link
                            href="/"
                            className="mt-6 inline-flex h-10 items-center rounded-lg px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                            style={{ backgroundColor: accent }}
                        >
                            Lihat Semua Produk
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                        {products.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                accentColor={accent}
                            />
                        ))}
                    </div>
                )}
            </div>
        </StorefrontLayout>
    );
}
