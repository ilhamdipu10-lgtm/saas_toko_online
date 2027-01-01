import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    BookOpen,
    Check,
    ChevronRight,
    Heart,
    MapPin,
    MessageCircle,
    Moon,
    PackageSearch,
    Search,
    ShoppingBag,
    Sparkles,
    Sun,
    Tag,
    X,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { ProductImage } from '@/components/storefront/product-image';
import { STOREFRONT_INFO_ARTICLES } from '@/data/storefront-dummy';
import { useAppearance } from '@/hooks/use-appearance';
import { discountPercent, formatRupiah, whatsappLink } from '@/lib/format';
import { cn } from '@/lib/utils';
import type {
    StoreCategory,
    StoreProduct,
    TenantStoreInfo,
} from '@/types/store';

const SHELF_GRADIENTS = [
    'from-[#0284C7] to-[#0369A1]',
    'from-[#0EA5E9] to-[#2563EB]',
    'from-[#F04938] to-[#DC2626]',
    'from-[#0F766E] to-[#115E59]',
];

function BookstoreCard({
    product,
    coral,
}: {
    product: StoreProduct;
    coral: string;
}) {
    const form = useForm({ product_id: product.id, quantity: 1 });
    const discount = discountPercent(product.price, product.compare_at_price);
    const outOfStock = product.stock <= 0;

    return (
        <article className="group flex flex-col overflow-hidden rounded-xl border border-[#EFEFEF] bg-white p-2.5 transition-all hover:-translate-y-0.5 hover:border-[#F04938]/50 hover:shadow-md dark:border-[#242934] dark:bg-[#171A21]">
            <Link
                href={`/product/${product.slug}`}
                className="relative block overflow-hidden rounded-lg bg-[#F8FAFC] dark:bg-[#111319]"
            >
                <ProductImage
                    src={product.image_url}
                    alt={product.name}
                    className="aspect-[3/4] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                {product.badge && (
                    <span
                        className="absolute top-2 left-2 rounded px-1.5 py-0.5 text-xs font-bold text-white"
                        style={{ backgroundColor: coral }}
                    >
                        {product.badge}
                    </span>
                )}
                {outOfStock && (
                    <span className="absolute inset-0 flex items-center justify-center bg-white/80 text-xs font-bold text-[#4B5563] dark:bg-black/75 dark:text-white">
                        Stok Habis
                    </span>
                )}
            </Link>

            <div className="mt-2.5 flex flex-1 flex-col">
                <span className="truncate text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                    {product.category?.name ?? 'Pilihan Toko'}
                </span>
                <Link
                    href={`/product/${product.slug}`}
                    className="mt-0.5 line-clamp-2 min-h-[2.4rem] text-xs leading-snug font-semibold text-[#1F2937] hover:text-[#F04938] sm:text-sm dark:text-[#F3F4F6]"
                >
                    {product.name}
                </Link>

                <div className="mt-auto pt-2.5">
                    <p className="font-display text-sm font-extrabold text-[#111827] tabular-nums sm:text-base dark:text-white">
                        {formatRupiah(product.price)}
                    </p>
                    {product.compare_at_price &&
                        product.compare_at_price > product.price && (
                            <div className="mt-1 flex items-center gap-1.5">
                                {discount && (
                                    <span className="rounded bg-[#FEE2E2] px-1.5 py-0.5 text-xs font-bold text-[#F04938] tabular-nums dark:bg-[#3A161A] dark:text-[#FCA5A5]">
                                        {discount}%
                                    </span>
                                )}
                                <span className="text-xs text-[#9CA3AF] tabular-nums line-through">
                                    {formatRupiah(product.compare_at_price)}
                                </span>
                            </div>
                        )}

                    <button
                        type="button"
                        disabled={outOfStock || form.processing}
                        onClick={() =>
                            form.post('/cart/add', { preserveScroll: true })
                        }
                        className="mt-2.5 inline-flex h-8 w-full items-center justify-center gap-1 rounded-lg border border-[#F04938]/40 bg-[#FFF5F4] text-xs font-semibold text-[#F04938] transition-colors hover:bg-[#F04938] hover:text-white disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#F04938]/40 dark:bg-[#2A1513] dark:text-[#FCA5A5] dark:hover:bg-[#F04938] dark:hover:text-white"
                    >
                        {form.recentlySuccessful ? (
                            <>
                                <Check className="size-3.5" />
                                <span>Masuk Keranjang</span>
                            </>
                        ) : (
                            <span>
                                {form.processing ? 'Proses…' : '+ Keranjang'}
                            </span>
                        )}
                    </button>
                </div>
            </div>
        </article>
    );
}

export function BookstoreHome({
    products,
    categories,
    activeCategory,
    activePromo = false,
    search: initialSearch,
}: {
    products: StoreProduct[];
    categories: StoreCategory[];
    activeCategory: string | null;
    activePromo?: boolean;
    search: string;
}) {
    const page = usePage();
    const tenantStore = page.props.tenantStore as TenantStoreInfo | null;
    const cartCount = (page.props.cartCount as number | undefined) ?? 0;
    const appName = (page.props.name as string | undefined) ?? 'Tokoku';

    const storeName = tenantStore?.name ?? 'Toko Buku';
    const coral = tenantStore?.primary_color || '#F04938';

    const [search, setSearch] = useState(initialSearch);
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    const waLink = whatsappLink(
        tenantStore?.whatsapp,
        `Halo ${storeName}, saya ingin bertanya ketersediaan buku/produk.`,
    );

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        router.get('/', search.trim() ? { search: search.trim() } : {}, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const clearSearch = () => {
        setSearch('');
        router.get('/', {}, { preserveState: true, preserveScroll: true });
    };

    const categoryHref = (slug: string | null, promo = false) => {
        const params = new URLSearchParams();
        if (slug) {
            params.set('category', slug);
        }
        if (promo) {
            params.set('promo', '1');
        }
        if (initialSearch) {
            params.set('search', initialSearch);
        }
        const q = params.toString();
        return q ? `/?${q}` : '/';
    };

    const promoProducts = (() => {
        const list = products.filter(
            (p) => p.compare_at_price && p.compare_at_price > p.price,
        );
        return (list.length > 0 ? list : products).slice(0, 6);
    })();

    const spotlight = promoProducts[0] ?? products[0] ?? null;

    const categoryShelves = categories
        .map((cat, idx) => ({
            category: cat,
            gradient: SHELF_GRADIENTS[idx % SHELF_GRADIENTS.length],
            items: products
                .filter((p) => p.category?.slug === cat.slug)
                .slice(0, 5),
        }))
        .filter((shelf) => shelf.items.length > 0);

    const isFiltered = Boolean(activeCategory || initialSearch || activePromo);

    return (
        <div className="flex min-h-screen flex-col bg-white font-body text-[#2F2F2F] antialiased selection:bg-[#F04938] selection:text-white dark:bg-[#0F1115] dark:text-[#F3F4F6]">
            <Head title={storeName} />

            {/* Mizanstore Coral Brand Header (mizanstore.pdf Page 1) */}
            <header className="sticky top-0 z-40 border-b border-[#EFEFEF] bg-white/95 backdrop-blur-sm dark:border-[#242934] dark:bg-[#0F1115]/95">
                <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:gap-5 sm:px-6 lg:px-8">
                    <Link href="/" className="flex shrink-0 items-center gap-2">
                        <BookOpen
                            className="size-6 shrink-0"
                            style={{ color: coral }}
                        />
                        <span
                            className="font-display text-lg font-extrabold tracking-tight lowercase sm:text-xl"
                            style={{ color: coral }}
                        >
                            {storeName}
                        </span>
                    </Link>

                    <form
                        onSubmit={submitSearch}
                        className="hidden flex-1 md:block"
                        role="search"
                    >
                        <div className="flex h-10 w-full items-center rounded-lg border border-[#E2E8F0] bg-[#FAFAFA] px-3 focus-within:border-[#F04938] focus-within:bg-white dark:border-[#242934] dark:bg-[#171A21]">
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder={`Cari judul produk atau koleksi di ${storeName}…`}
                                className="h-full w-full bg-transparent text-sm outline-none placeholder:text-[#9CA3AF]"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={clearSearch}
                                    aria-label="Hapus pencarian"
                                    className="mr-1 rounded p-1 text-[#6B7280] hover:text-[#111827]"
                                >
                                    <X className="size-4" />
                                </button>
                            )}
                            <button
                                type="submit"
                                aria-label="Cari"
                                className="p-1 text-[#4B5563] hover:text-[#F04938]"
                            >
                                <Search className="size-4" />
                            </button>
                        </div>
                    </form>

                    <div className="ml-auto flex items-center gap-3 text-xs font-medium text-[#4B5563] dark:text-[#D1D5DB]">
                        <button
                            type="button"
                            onClick={() =>
                                updateAppearance(isDark ? 'light' : 'dark')
                            }
                            aria-label={
                                isDark
                                    ? 'Aktifkan mode terang'
                                    : 'Aktifkan mode gelap'
                            }
                            className="inline-flex size-8 items-center justify-center rounded-lg border border-[#E5E7EB] hover:border-[#F04938] dark:border-[#242934]"
                        >
                            {isDark ? (
                                <Sun className="size-4" />
                            ) : (
                                <Moon className="size-4" />
                            )}
                        </button>

                        <Link
                            href="/?promo=1"
                            className="hidden items-center gap-1.5 hover:text-[#F04938] sm:inline-flex"
                        >
                            <Heart className="size-4" />
                            <span>Promo</span>
                        </Link>

                        <Link
                            href="/cart"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] px-3 py-1.5 font-semibold text-[#111827] tabular-nums hover:border-[#F04938] dark:border-[#242934] dark:text-white"
                            aria-label={`Keranjang (${cartCount} item)`}
                        >
                            <ShoppingBag className="size-4" />
                            <span>{cartCount} item</span>
                        </Link>
                    </div>
                </div>

                {/* Sub-Nav Bar (mizanstore.pdf Page 1) */}
                <div className="hidden border-t border-[#F3F4F6] md:block dark:border-[#1E232D]">
                    <nav className="mx-auto flex h-10 w-full max-w-7xl items-center justify-center gap-6 px-4 text-xs font-semibold text-[#4B5563] dark:text-[#D1D5DB]">
                        <Link
                            href={categoryHref(null)}
                            className={cn(
                                'hover:text-[#F04938]',
                                !isFiltered && 'text-[#F04938]',
                            )}
                        >
                            Semua Koleksi
                        </Link>
                        {categories.map((cat) => (
                            <Link
                                key={cat.id}
                                href={categoryHref(cat.slug)}
                                className={cn(
                                    'hover:text-[#F04938]',
                                    activeCategory === cat.slug &&
                                        'text-[#F04938]',
                                )}
                            >
                                {cat.name}
                            </Link>
                        ))}
                        <Link
                            href="/?promo=1"
                            className={cn(
                                'hover:text-[#F04938]',
                                activePromo && 'text-[#F04938]',
                            )}
                        >
                            Promo &amp; Sale
                        </Link>
                        <Link
                            href="#blog-toko"
                            className="hover:text-[#F04938]"
                        >
                            Blog
                        </Link>
                    </nav>
                </div>

                {/* Mobile Search */}
                <form
                    onSubmit={submitSearch}
                    className="px-4 pb-3 md:hidden"
                    role="search"
                >
                    <div className="flex h-9 items-center rounded-lg border border-[#E2E8F0] bg-[#FAFAFA] px-3 dark:border-[#242934] dark:bg-[#171A21]">
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder={`Cari di ${storeName}…`}
                            className="h-full w-full bg-transparent text-xs outline-none"
                        />
                        <button
                            type="submit"
                            aria-label="Cari"
                            className="p-1 text-[#F04938]"
                        >
                            <Search className="size-4" />
                        </button>
                    </div>
                </form>
            </header>

            <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 sm:px-6 lg:px-8">
                {/* Warm Editorial Promo Banner + 4 Mini Banner Thumbnails (mizanstore.pdf Page 1) */}
                {!isFiltered && (
                    <>
                        <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-[#FDF3C7] via-[#FCE79C] to-[#F5D061] p-6 text-[#2B2118] shadow-xs sm:p-10">
                            <div className="grid items-center gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                                <div>
                                    <span
                                        className="inline-block rounded-full px-3 py-1 text-xs font-bold text-white uppercase"
                                        style={{ backgroundColor: coral }}
                                    >
                                        Pre-Order &amp; Penawaran Resmi
                                    </span>

                                    <h1 className="mt-3 font-display text-3xl leading-tight font-extrabold tracking-tight text-[#1F1A14] sm:text-4xl">
                                        {storeName}
                                    </h1>

                                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#4E3F2C] sm:text-base">
                                        {tenantStore?.tagline ??
                                            tenantStore?.description ??
                                            'Temukan koleksi produk pilihan lengkap dengan harga spesial dan pengiriman terpercaya.'}
                                    </p>

                                    {spotlight && (
                                        <div className="mt-4 flex flex-wrap items-center gap-3">
                                            <span className="rounded-lg bg-[#1F1A14] px-3 py-1.5 font-display text-sm font-bold text-white tabular-nums">
                                                Mulai{' '}
                                                {formatRupiah(spotlight.price)}
                                            </span>
                                            <Link
                                                href={`/product/${spotlight.slug}`}
                                                className="inline-flex items-center gap-1 rounded-full px-5 py-2 text-xs font-bold text-white shadow-xs transition-transform hover:scale-[1.02]"
                                                style={{
                                                    backgroundColor: coral,
                                                }}
                                            >
                                                Selengkapnya
                                                <ChevronRight className="size-3.5" />
                                            </Link>
                                        </div>
                                    )}
                                </div>

                                {spotlight && (
                                    <Link
                                        href={`/product/${spotlight.slug}`}
                                        className="mx-auto flex w-full max-w-sm items-center gap-4 rounded-2xl border border-black/10 bg-white/90 p-4 shadow-sm"
                                    >
                                        <ProductImage
                                            src={spotlight.image_url}
                                            alt={spotlight.name}
                                            className="aspect-[3/4] w-24 shrink-0 rounded-lg object-cover shadow-xs"
                                        />
                                        <div className="min-w-0">
                                            <p className="text-xs font-semibold text-[#F04938]">
                                                {spotlight.badge ??
                                                    'Edisi Pilihan'}
                                            </p>
                                            <p className="mt-1 line-clamp-2 font-display text-base font-bold text-[#111827]">
                                                {spotlight.name}
                                            </p>
                                            <p className="mt-1 font-display text-lg font-extrabold text-[#111827] tabular-nums">
                                                {formatRupiah(spotlight.price)}
                                            </p>
                                        </div>
                                    </Link>
                                )}
                            </div>
                        </section>

                        {/* 4 Mini Promo Thumbnails Row */}
                        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {[
                                {
                                    title: 'Promo Diskon',
                                    sub: 'Hemat s/d 50%',
                                    href: '/?promo=1',
                                    tint: 'bg-[#E0F2FE] text-[#0369A1]',
                                },
                                {
                                    title: 'Pre-Order & Baru',
                                    sub: 'Koleksi Terbaru',
                                    href: '#special-offer',
                                    tint: 'bg-[#FEF3C7] text-[#92400E]',
                                },
                                {
                                    title: 'Pilihan Terlaris',
                                    sub: 'Favorit Pembeli',
                                    href: '#katalog-utama',
                                    tint: 'bg-[#FEE2E2] text-[#B91C1C]',
                                },
                                {
                                    title: 'Pengiriman Cepat',
                                    sub: 'COD & Transfer',
                                    href: '/cart',
                                    tint: 'bg-[#ECFDF5] text-[#047857]',
                                },
                            ].map((tile) => (
                                <Link
                                    key={tile.title}
                                    href={tile.href}
                                    className={cn(
                                        'rounded-xl px-4 py-3 text-center transition-transform hover:-translate-y-0.5',
                                        tile.tint,
                                    )}
                                >
                                    <p className="font-display text-sm font-extrabold">
                                        {tile.title}
                                    </p>
                                    <p className="text-xs opacity-85">
                                        {tile.sub}
                                    </p>
                                </Link>
                            ))}
                        </div>
                    </>
                )}

                {/* Shelf 1: Pre Order & Special Offer */}
                {!isFiltered && promoProducts.length > 0 && (
                    <section id="special-offer" className="pt-10">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="font-display text-lg font-bold text-[#1F2937] sm:text-xl dark:text-white">
                                Pre Order &amp; Special Offer
                            </h2>
                            <Link
                                href="/?promo=1"
                                className="text-xs font-semibold text-[#6B7280] hover:text-[#F04938]"
                            >
                                Lihat Semua
                            </Link>
                        </div>

                        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
                            {promoProducts.map((product) => (
                                <BookstoreCard
                                    key={product.id}
                                    product={product}
                                    coral={coral}
                                />
                            ))}
                        </div>
                    </section>
                )}

                {/* Curated Category Shelves with Left Poster Card (mizanstore.pdf Pages 1-3) */}
                {!isFiltered &&
                    categoryShelves.map((shelf) => (
                        <section key={shelf.category.id} className="pt-10">
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="font-display text-lg font-bold text-[#1F2937] sm:text-xl dark:text-white">
                                    {shelf.category.name}
                                </h2>
                                <Link
                                    href={categoryHref(shelf.category.slug)}
                                    className="text-xs font-semibold text-[#6B7280] hover:text-[#F04938]"
                                >
                                    Lihat Semua
                                </Link>
                            </div>

                            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
                                {/* Signature Mizanstore Left Poster Tile */}
                                <Link
                                    href={categoryHref(shelf.category.slug)}
                                    className={cn(
                                        'flex flex-col justify-between rounded-xl bg-gradient-to-br p-4 text-white shadow-xs transition-transform hover:-translate-y-0.5',
                                        shelf.gradient,
                                    )}
                                >
                                    <div>
                                        <span className="inline-flex items-center gap-1 rounded bg-white/20 px-2 py-0.5 text-xs font-bold">
                                            <Sparkles className="size-3" />
                                            Kurasi
                                        </span>
                                        <h3 className="mt-3 font-display text-lg leading-snug font-extrabold">
                                            {shelf.category.name}
                                        </h3>
                                        <p className="mt-1.5 text-xs leading-relaxed text-white/85">
                                            Koleksi pilihan terbaik dalam
                                            kategori{' '}
                                            {shelf.category.name.toLowerCase()}.
                                        </p>
                                    </div>
                                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold">
                                        Jelajahi
                                        <ChevronRight className="size-3.5" />
                                    </span>
                                </Link>

                                {shelf.items.map((product) => (
                                    <BookstoreCard
                                        key={product.id}
                                        product={product}
                                        coral={coral}
                                    />
                                ))}
                            </div>
                        </section>
                    ))}

                {/* Full / Filtered Catalog Grid */}
                <section id="katalog-utama" className="pt-10">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEFEF] pb-3 dark:border-[#242934]">
                        <div className="flex items-center gap-2">
                            <Tag className="size-4 text-[#F04938]" />
                            <h2 className="font-display text-lg font-bold text-[#1F2937] sm:text-xl dark:text-white">
                                {initialSearch
                                    ? `Hasil Pencarian “${initialSearch}”`
                                    : activePromo
                                      ? 'Semua Produk Promo'
                                      : activeCategory
                                        ? `Kategori ${categories.find((c) => c.slug === activeCategory)?.name ?? ''}`
                                        : 'Semua Koleksi Katalog'}
                            </h2>
                        </div>
                        {isFiltered && (
                            <Link
                                href="/"
                                className="text-xs font-bold text-[#F04938] hover:underline"
                            >
                                Reset Filter
                            </Link>
                        )}
                    </div>

                    {products.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[#E5E7EB] py-16 text-center dark:border-[#242934]">
                            <PackageSearch className="mx-auto size-10 text-[#9CA3AF]" />
                            <p className="mt-3 font-display text-lg font-bold">
                                Produk tidak ditemukan
                            </p>
                            <Link
                                href="/"
                                className="mt-4 inline-flex rounded-lg px-5 py-2 text-xs font-bold text-white"
                                style={{ backgroundColor: coral }}
                            >
                                Lihat Semua Koleksi
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
                            {products.map((product) => (
                                <BookstoreCard
                                    key={product.id}
                                    product={product}
                                    coral={coral}
                                />
                            ))}
                        </div>
                    )}
                </section>

                {/* Blog & Artikel Section (mizanstore.pdf Page 4) */}
                <section id="blog-toko" className="pt-12 pb-12">
                    <h2 className="mb-4 font-display text-lg font-bold text-[#1F2937] sm:text-xl dark:text-white">
                        Blog &amp; Rekomendasi {storeName}
                    </h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {STOREFRONT_INFO_ARTICLES.slice(0, 4).map((article) => (
                            <Link
                                key={article.id}
                                href={article.href}
                                className="group overflow-hidden rounded-xl border border-[#EFEFEF] bg-white transition-shadow hover:shadow-sm dark:border-[#242934] dark:bg-[#171A21]"
                            >
                                <ProductImage
                                    src={article.imageUrl}
                                    alt={article.title}
                                    className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                                <div className="p-3.5">
                                    <p className="line-clamp-2 text-sm leading-snug font-bold text-[#1F2937] group-hover:text-[#F04938] dark:text-white">
                                        {article.title}
                                    </p>
                                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#6B7280] dark:text-[#9CA3AF]">
                                        {article.excerpt}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            </main>

            {/* Signature Coral Red Full-Width Footer (mizanstore.pdf Page 4) */}
            <footer className="text-white" style={{ backgroundColor: coral }}>
                <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
                    <div>
                        <p className="font-display text-2xl font-extrabold tracking-tight lowercase">
                            {storeName}
                        </p>
                        <p className="mt-4 text-xs font-semibold uppercase opacity-80">
                            Contact Us
                        </p>
                        {waLink && (
                            <a
                                href={waLink}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
                            >
                                <MessageCircle className="size-4" />
                                WhatsApp {tenantStore?.whatsapp}
                            </a>
                        )}
                    </div>

                    <div>
                        <p className="text-sm font-bold">{storeName}</p>
                        <ul className="mt-3 space-y-2 text-xs opacity-90">
                            <li>
                                <Link
                                    href="/?promo=1"
                                    className="hover:underline"
                                >
                                    Info Promo &amp; Diskon
                                </Link>
                            </li>
                            <li>
                                <Link href="/" className="hover:underline">
                                    Semua Katalog Koleksi
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="#blog-toko"
                                    className="hover:underline"
                                >
                                    Artikel &amp; Panduan
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <p className="text-sm font-bold">Bantuan</p>
                        <ul className="mt-3 space-y-2 text-xs opacity-90">
                            <li>
                                <Link href="/cart" className="hover:underline">
                                    Keranjang &amp; Cara Belanja
                                </Link>
                            </li>
                            <li>Pembayaran COD &amp; Transfer Bank</li>
                            <li>Didukung oleh {appName}</li>
                        </ul>
                    </div>

                    <div>
                        <div className="rounded-lg border border-white/30 bg-white/10 p-3.5 text-xs">
                            <p className="flex items-center gap-1.5 font-bold">
                                <MapPin className="size-4 shrink-0" />
                                Lokasi Toko Utama
                            </p>
                            <p className="mt-2 leading-relaxed opacity-90">
                                {tenantStore?.address ||
                                    'Pengiriman & layanan WhatsApp setiap hari'}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="border-t border-white/20">
                    <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs opacity-90 sm:px-6 lg:px-8">
                        <span>
                            © {new Date().getFullYear()} {storeName}. All rights
                            reserved.
                        </span>
                        <span>Etalase resmi didukung {appName}</span>
                    </div>
                </div>
            </footer>

            {waLink && (
                <a
                    href={waLink}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Chat WhatsApp toko"
                    className="fixed right-5 bottom-5 z-40 inline-flex size-12 items-center justify-center rounded-full bg-[#22C55E] text-white shadow-lg transition-transform hover:scale-105"
                >
                    <MessageCircle className="size-6" />
                </a>
            )}
        </div>
    );
}
