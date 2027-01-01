import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    Award,
    Check,
    ChevronLeft,
    ChevronRight,
    Layers,
    MapPin,
    MessageCircle,
    Moon,
    PackageCheck,
    PackageSearch,
    Quote,
    Search,
    ShieldCheck,
    ShoppingBag,
    Sparkles,
    Star,
    Sun,
    X,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { ProductImage } from '@/components/storefront/product-image';
import { useAppearance } from '@/hooks/use-appearance';
import { discountPercent, formatRupiah, whatsappLink } from '@/lib/format';
import { cn } from '@/lib/utils';
import type {
    StoreCategory,
    StoreProduct,
    TenantStoreInfo,
} from '@/types/store';

const SEPATU_TESTIMONIALS = [
    {
        id: 't1',
        quote: 'Kualitas produk sangat nyaman dipakai seharian, bahannya kokoh dan pengirimannya cepat sampai rumah.',
        author: 'Raka Pratama',
        date: 'Pelanggan Terverifikasi',
    },
    {
        id: 't2',
        quote: 'Desainnya rapi dan pas di kaki. Pesan lewat web lalu konfirmasi WhatsApp, langsung diproses hari yang sama.',
        author: 'Nadia Kusuma',
        date: 'Pelanggan Terverifikasi',
    },
    {
        id: 't3',
        quote: 'Harga promo jauh lebih hemat daripada toko lain, kemasan aman dan admin sangat responsif.',
        author: 'Hendra Wijaya',
        date: 'Pelanggan Terverifikasi',
    },
];

function FootwearProductCard({
    product,
    brandGreen,
}: {
    product: StoreProduct;
    brandGreen: string;
}) {
    const form = useForm({ product_id: product.id, quantity: 1 });
    const discount = discountPercent(product.price, product.compare_at_price);
    const savings =
        product.compare_at_price && product.compare_at_price > product.price
            ? product.compare_at_price - product.price
            : null;
    const outOfStock = product.stock <= 0;

    return (
        <article className="group flex flex-col">
            <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#F4F5F4] transition-all hover:border-[#054D34]/40 hover:shadow-md dark:border-[#242C28] dark:bg-[#171D1A]">
                <div className="flex items-center justify-between px-3.5 pt-3 text-xs font-medium text-[#4B5563] dark:text-[#9CA3AF]">
                    <span className="truncate font-semibold">
                        {product.badge ?? product.category?.name ?? 'Pilihan'}
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-[#054D34] dark:text-[#6EE7B7]">
                        Stok {product.stock}
                    </span>
                </div>

                <Link
                    href={`/product/${product.slug}`}
                    className="relative block px-4 py-3"
                >
                    <ProductImage
                        src={product.image_url}
                        alt={product.name}
                        className="aspect-[4/3] w-full rounded-xl object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    {outOfStock && (
                        <span className="absolute inset-4 flex items-center justify-center rounded-xl bg-white/80 text-xs font-bold text-[#374151] dark:bg-black/75 dark:text-white">
                            Stok Habis
                        </span>
                    )}
                </Link>

                {/* Signature K-Walk emerald savings bar & feature spec row */}
                <div className="px-3.5 pb-3">
                    {discount && savings ? (
                        <div
                            className="rounded-lg px-2.5 py-1 text-center text-xs font-bold text-white tabular-nums"
                            style={{ backgroundColor: brandGreen }}
                        >
                            {discount}% · HEMAT {formatRupiah(savings)}
                        </div>
                    ) : (
                        <div className="rounded-lg bg-[#E5E9E6] px-2.5 py-1 text-center text-xs font-semibold text-[#1F2937] dark:bg-[#222B26] dark:text-[#D1D5DB]">
                            Koleksi Resmi · Siap Kirim
                        </div>
                    )}

                    <div className="mt-2.5 grid grid-cols-3 gap-1 border-t border-[#E2E6E3] pt-2 text-center text-xs text-[#4B5563] dark:border-[#242C28] dark:text-[#9CA3AF]">
                        <span className="flex flex-col items-center gap-0.5">
                            <PackageCheck className="size-3.5 text-[#054D34] dark:text-[#6EE7B7]" />
                            <span className="truncate">Rapi</span>
                        </span>
                        <span className="flex flex-col items-center gap-0.5">
                            <ShieldCheck className="size-3.5 text-[#054D34] dark:text-[#6EE7B7]" />
                            <span className="truncate">Terjamin</span>
                        </span>
                        <span className="flex flex-col items-center gap-0.5">
                            <Layers className="size-3.5 text-[#054D34] dark:text-[#6EE7B7]" />
                            <span className="truncate">Pilihan</span>
                        </span>
                    </div>
                </div>
            </div>

            <div className="mt-3 flex flex-1 flex-col px-0.5">
                <Link
                    href={`/product/${product.slug}`}
                    className="line-clamp-2 min-h-[2.4rem] text-sm leading-snug font-semibold text-[#111827] hover:text-[#054D34] dark:text-[#F9FAFB] dark:hover:text-[#6EE7B7]"
                >
                    {product.name}
                </Link>

                <div className="mt-1.5 flex items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-1.5">
                        <span className="font-display text-base font-extrabold text-[#111827] tabular-nums dark:text-white">
                            {formatRupiah(product.price)}
                        </span>
                        {product.compare_at_price &&
                            product.compare_at_price > product.price && (
                                <span className="text-xs text-[#9CA3AF] tabular-nums line-through">
                                    {formatRupiah(product.compare_at_price)}
                                </span>
                            )}
                    </div>

                    <button
                        type="button"
                        disabled={outOfStock || form.processing}
                        onClick={() =>
                            form.post('/cart/add', { preserveScroll: true })
                        }
                        className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-3 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
                        style={{ backgroundColor: brandGreen }}
                    >
                        {form.recentlySuccessful ? (
                            <>
                                <Check className="size-3.5" />
                                <span>Masuk</span>
                            </>
                        ) : (
                            <span>{form.processing ? '…' : '+ Beli'}</span>
                        )}
                    </button>
                </div>
            </div>
        </article>
    );
}

export function FootwearHome({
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

    const storeName = tenantStore?.name ?? 'Toko Resmi';
    const brandGreen = tenantStore?.primary_color || '#054D34';

    const [searchOpen, setSearchOpen] = useState(Boolean(initialSearch));
    const [search, setSearch] = useState(initialSearch);
    const [slideIdx, setSlideIdx] = useState(0);
    const [testimonialIdx, setTestimonialIdx] = useState(0);
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    const waLink = whatsappLink(
        tenantStore?.whatsapp,
        `Halo ${storeName}, saya ingin bertanya mengenai koleksi produk Anda.`,
    );

    const megaSaleProducts = (() => {
        const discounted = products.filter(
            (p) => p.compare_at_price && p.compare_at_price > p.price,
        );
        return (discounted.length > 0 ? discounted : products).slice(0, 5);
    })();

    const heroSlides = [
        {
            badge: 'Choose Better · Koleksi Resmi',
            title: storeName,
            subtitle:
                tenantStore?.tagline ??
                'Kenyamanan & gaya terbaik untuk setiap langkah harian Anda.',
            cta: 'Lihat Koleksi Terlaris',
            href: '#produk-terlaris',
            product: megaSaleProducts[0] ?? products[0] ?? null,
        },
        {
            badge: 'Mega Sale Hemat · Penawaran Terbatas',
            title: 'Potongan Harga Koleksi Pilihan',
            subtitle:
                tenantStore?.description ??
                'Dapatkan produk unggulan dengan kualitas teruji, siap dikirim atau bayar COD.',
            cta: 'Serbu Mega Sale',
            href: '/?promo=1',
            product: megaSaleProducts[1] ?? products[1] ?? products[0] ?? null,
        },
    ];

    useEffect(() => {
        const timer = window.setInterval(() => {
            setSlideIdx((prev) => (prev + 1) % heroSlides.length);
        }, 6500);
        return () => window.clearInterval(timer);
    }, [heroSlides.length]);

    const currentSlide = heroSlides[slideIdx];
    const currentTestimonial = SEPATU_TESTIMONIALS[testimonialIdx];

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

    const seriesCards = categories.slice(0, 3).map((cat) => {
        const sample = products.find((p) => p.category?.slug === cat.slug);
        return {
            slug: cat.slug,
            title: `${cat.name} Collection`,
            subtitle:
                sample?.description ??
                `Pilihan lengkap koleksi ${cat.name.toLowerCase()} untuk aktivitas harian.`,
            imageUrl: sample?.image_url ?? products[0]?.image_url ?? null,
        };
    });

    return (
        <div className="flex min-h-screen flex-col bg-white font-body text-[#111827] antialiased selection:bg-[#054D34] selection:text-white dark:bg-[#0E1210] dark:text-[#F3F4F6]">
            <Head title={storeName} />

            {/* Minimal Centered Brand Header (sepatu.pdf Page 1) */}
            <header className="sticky top-0 z-40 border-b border-[#EAECEB] bg-white/95 backdrop-blur-sm dark:border-[#1E2521] dark:bg-[#0E1210]/95">
                <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <Link href="/" className="flex items-center gap-2.5">
                        <span
                            className="flex size-8 items-center justify-center rounded-lg text-white"
                            style={{ backgroundColor: brandGreen }}
                        >
                            <Award className="size-4" />
                        </span>
                        <span className="font-display text-lg font-extrabold tracking-tight text-[#111827] dark:text-white">
                            {storeName}
                        </span>
                    </Link>

                    <nav className="hidden items-center gap-6 text-sm font-medium text-[#4B5563] md:flex dark:text-[#D1D5DB]">
                        <Link
                            href="#produk-terlaris"
                            className="hover:text-[#054D34] dark:hover:text-[#6EE7B7]"
                        >
                            Terlaris
                        </Link>
                        <Link
                            href="/?promo=1"
                            className="hover:text-[#054D34] dark:hover:text-[#6EE7B7]"
                        >
                            Promo
                        </Link>
                        {categories.slice(0, 3).map((cat) => (
                            <Link
                                key={cat.id}
                                href={categoryHref(cat.slug)}
                                className={cn(
                                    'hover:text-[#054D34] dark:hover:text-[#6EE7B7]',
                                    activeCategory === cat.slug &&
                                        'font-bold text-[#054D34] dark:text-[#6EE7B7]',
                                )}
                            >
                                {cat.name}
                            </Link>
                        ))}
                    </nav>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setSearchOpen((v) => !v)}
                            aria-label="Buka pencarian"
                            className="inline-flex size-9 items-center justify-center rounded-full text-[#374151] hover:bg-[#F3F4F6] dark:text-[#D1D5DB] dark:hover:bg-[#1E2521]"
                        >
                            <Search className="size-4.5" />
                        </button>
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
                            className="inline-flex size-9 items-center justify-center rounded-full text-[#374151] hover:bg-[#F3F4F6] dark:text-[#D1D5DB] dark:hover:bg-[#1E2521]"
                        >
                            {isDark ? (
                                <Sun className="size-4.5" />
                            ) : (
                                <Moon className="size-4.5" />
                            )}
                        </button>
                        <Link
                            href="/cart"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#D1D5DB] px-3 py-1.5 text-xs font-semibold text-[#111827] tabular-nums hover:border-[#054D34] dark:border-[#2E3832] dark:text-white"
                            aria-label={`Keranjang (${cartCount} item)`}
                        >
                            <ShoppingBag className="size-4" />
                            <span>{cartCount}</span>
                        </Link>
                    </div>
                </div>

                {searchOpen && (
                    <form
                        onSubmit={submitSearch}
                        className="border-t border-[#F3F4F6] bg-[#FAFAFA] px-4 py-2.5 dark:border-[#1E2521] dark:bg-[#131815]"
                        role="search"
                    >
                        <div className="mx-auto flex max-w-2xl items-center gap-2">
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder={`Cari produk di ${storeName}…`}
                                className="h-9 flex-1 rounded-full border border-[#D1D5DB] bg-white px-4 text-sm outline-none focus:border-[#054D34] dark:border-[#2E3832] dark:bg-[#0E1210]"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={clearSearch}
                                    aria-label="Reset pencarian"
                                    className="rounded-full p-1.5 text-[#6B7280] hover:text-[#111827]"
                                >
                                    <X className="size-4" />
                                </button>
                            )}
                            <button
                                type="submit"
                                className="h-9 rounded-full px-4 text-xs font-semibold text-white"
                                style={{ backgroundColor: brandGreen }}
                            >
                                Cari
                            </button>
                        </div>
                    </form>
                )}
            </header>

            <main className="flex-1">
                {/* Full-Width Emerald Brand Hero Banner (sepatu.pdf Page 1) */}
                <section
                    className="relative overflow-hidden text-white"
                    style={{
                        background: `linear-gradient(115deg, ${brandGreen} 0%, #108474 60%, #159A82 100%)`,
                    }}
                >
                    <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1.2fr_0.8fr] lg:px-8">
                        <div>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold tracking-wide text-white backdrop-blur-xs">
                                <Sparkles className="size-3.5 text-[#FBCD0A]" />
                                {currentSlide.badge}
                            </span>

                            <h1 className="mt-4 font-display text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-5xl">
                                {currentSlide.title}
                            </h1>

                            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">
                                {currentSlide.subtitle}
                            </p>

                            <div className="mt-6 flex flex-wrap items-center gap-3">
                                <Link
                                    href={currentSlide.href}
                                    className="inline-flex items-center rounded-lg bg-[#262626] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-transform hover:scale-[1.02]"
                                >
                                    {currentSlide.cta}
                                </Link>
                                {waLink && (
                                    <a
                                        href={waLink}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/40 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-xs hover:bg-white/20"
                                    >
                                        <MessageCircle className="size-4" />
                                        Tanya Admin
                                    </a>
                                )}
                            </div>

                            <div className="mt-6 flex items-center gap-2">
                                {heroSlides.map((s, idx) => (
                                    <button
                                        key={s.title}
                                        type="button"
                                        onClick={() => setSlideIdx(idx)}
                                        aria-label={`Slide ${idx + 1}`}
                                        className={cn(
                                            'h-2 rounded-full transition-all',
                                            slideIdx === idx
                                                ? 'w-7 bg-[#FBCD0A]'
                                                : 'w-2 bg-white/40',
                                        )}
                                    />
                                ))}
                            </div>
                        </div>

                        {currentSlide.product && (
                            <Link
                                href={`/product/${currentSlide.product.slug}`}
                                className="mx-auto flex w-full max-w-sm items-center gap-4 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm transition-transform hover:scale-[1.01]"
                            >
                                <ProductImage
                                    src={currentSlide.product.image_url}
                                    alt={currentSlide.product.name}
                                    className="size-28 shrink-0 rounded-xl bg-white object-cover sm:size-32"
                                />
                                <div className="min-w-0 text-white">
                                    <span className="inline-block rounded bg-[#FBCD0A] px-2 py-0.5 text-xs font-extrabold text-[#111827]">
                                        Produk Pilihan
                                    </span>
                                    <p className="mt-1.5 line-clamp-2 font-display text-base font-bold">
                                        {currentSlide.product.name}
                                    </p>
                                    <p className="mt-1 font-display text-lg font-extrabold text-[#FBCD0A] tabular-nums">
                                        {formatRupiah(
                                            currentSlide.product.price,
                                        )}
                                    </p>
                                </div>
                            </Link>
                        )}
                    </div>
                </section>

                {/* Mega Sale Section (sepatu.pdf Page 1) */}
                {megaSaleProducts.length > 0 &&
                    !activeCategory &&
                    !initialSearch &&
                    !activePromo && (
                        <section className="mx-auto w-full max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
                            <h2 className="text-center font-display text-2xl font-bold tracking-tight text-[#111827] dark:text-white">
                                Mega Sale | Penawaran Spesial
                            </h2>

                            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                                {megaSaleProducts.map((product) => (
                                    <FootwearProductCard
                                        key={product.id}
                                        product={product}
                                        brandGreen={brandGreen}
                                    />
                                ))}
                            </div>
                        </section>
                    )}

                {/* Produk Terlaris / Catalog Section (4-col Grid matching sepatu.pdf Page 1) */}
                <section
                    id="produk-terlaris"
                    className="mx-auto w-full max-w-7xl px-4 pt-12 pb-10 sm:px-6 lg:px-8"
                >
                    <div className="text-center">
                        <h2 className="font-display text-2xl font-bold tracking-tight text-[#111827] dark:text-white">
                            {initialSearch
                                ? `Hasil Pencarian “${initialSearch}”`
                                : activePromo
                                  ? 'Produk Promo & Hemat'
                                  : activeCategory
                                    ? `Koleksi ${categories.find((c) => c.slug === activeCategory)?.name ?? ''}`
                                    : 'Produk Terlaris'}
                        </h2>
                        <div className="mt-4 flex flex-wrap justify-center gap-2">
                            <Link
                                href={categoryHref(null, false)}
                                className={cn(
                                    'rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors',
                                    !activeCategory && !activePromo
                                        ? 'border-transparent text-white'
                                        : 'border-[#D1D5DB] bg-white text-[#374151] hover:border-[#054D34] dark:border-[#2E3832] dark:bg-[#171D1A] dark:text-[#D1D5DB]',
                                )}
                                style={
                                    !activeCategory && !activePromo
                                        ? { backgroundColor: brandGreen }
                                        : undefined
                                }
                            >
                                Semua
                            </Link>
                            <Link
                                href={categoryHref(null, true)}
                                className={cn(
                                    'rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors',
                                    activePromo
                                        ? 'border-transparent text-white'
                                        : 'border-[#D1D5DB] bg-white text-[#374151] hover:border-[#054D34] dark:border-[#2E3832] dark:bg-[#171D1A] dark:text-[#D1D5DB]',
                                )}
                                style={
                                    activePromo
                                        ? { backgroundColor: brandGreen }
                                        : undefined
                                }
                            >
                                Promo
                            </Link>
                            {categories.map((cat) => (
                                <Link
                                    key={cat.id}
                                    href={categoryHref(cat.slug)}
                                    className={cn(
                                        'rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors',
                                        activeCategory === cat.slug
                                            ? 'border-transparent text-white'
                                            : 'border-[#D1D5DB] bg-white text-[#374151] hover:border-[#054D34] dark:border-[#2E3832] dark:bg-[#171D1A] dark:text-[#D1D5DB]',
                                    )}
                                    style={
                                        activeCategory === cat.slug
                                            ? { backgroundColor: brandGreen }
                                            : undefined
                                    }
                                >
                                    {cat.name}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {products.length === 0 ? (
                        <div className="mt-8 rounded-2xl border border-dashed border-[#D1D5DB] px-6 py-16 text-center dark:border-[#2E3832]">
                            <PackageSearch className="mx-auto size-10 text-[#9CA3AF]" />
                            <p className="mt-3 font-display text-lg font-bold">
                                Produk tidak ditemukan
                            </p>
                            <Link
                                href="/"
                                className="mt-4 inline-flex rounded-full px-5 py-2 text-xs font-semibold text-white"
                                style={{ backgroundColor: brandGreen }}
                            >
                                Tampilkan Semua
                            </Link>
                        </div>
                    ) : (
                        <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                            {products.map((product) => (
                                <FootwearProductCard
                                    key={product.id}
                                    product={product}
                                    brandGreen={brandGreen}
                                />
                            ))}
                        </div>
                    )}
                </section>

                {/* Store Series 3-Column Showcase (sepatu.pdf Page 2) */}
                {seriesCards.length > 0 && (
                    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                        <h2 className="text-center font-display text-2xl font-bold tracking-tight text-[#111827] dark:text-white">
                            {storeName} Series
                        </h2>
                        <div className="mt-6 grid gap-5 sm:grid-cols-3">
                            {seriesCards.map((series) => (
                                <Link
                                    key={series.slug}
                                    href={categoryHref(series.slug)}
                                    className="group overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#F7F8F7] text-center transition-all hover:shadow-md dark:border-[#242C28] dark:bg-[#171D1A]"
                                >
                                    <ProductImage
                                        src={series.imageUrl}
                                        alt={series.title}
                                        className="aspect-[16/11] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                    <div className="p-5">
                                        <p className="font-display text-lg font-extrabold text-[#111827] dark:text-white">
                                            {series.title}
                                        </p>
                                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#6B7280] dark:text-[#9CA3AF]">
                                            {series.subtitle}
                                        </p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}

                {/* Testimonial Slider (sepatu.pdf Page 2: "Selaras untuk Setiap Langkah") */}
                <section className="mx-auto w-full max-w-4xl px-4 py-10 text-center sm:px-6">
                    <h2 className="font-display text-2xl font-bold text-[#111827] dark:text-white">
                        Selaras untuk Setiap Langkah
                    </h2>
                    <div className="mt-2 flex items-center justify-center gap-1 text-xs font-semibold text-[#054D34] dark:text-[#6EE7B7]">
                        {[0, 1, 2, 3, 4].map((i) => (
                            <Star
                                key={i}
                                className="size-4 fill-[#054D34] text-[#054D34] dark:fill-[#6EE7B7] dark:text-[#6EE7B7]"
                            />
                        ))}
                        <span className="ml-1.5 text-[#374151] dark:text-[#D1D5DB]">
                            4.9 / 5.0
                        </span>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] p-6 sm:p-8 dark:border-[#242C28] dark:bg-[#171D1A]">
                        <button
                            type="button"
                            onClick={() =>
                                setTestimonialIdx(
                                    (i) =>
                                        (i - 1 + SEPATU_TESTIMONIALS.length) %
                                        SEPATU_TESTIMONIALS.length,
                                )
                            }
                            aria-label="Testimoni sebelumnya"
                            className="rounded-full p-2 text-[#4B5563] hover:bg-white dark:text-[#D1D5DB]"
                        >
                            <ChevronLeft className="size-5" />
                        </button>

                        <div className="max-w-xl">
                            <Quote className="mx-auto size-6 text-[#9CA3AF]" />
                            <p className="mt-3 text-sm leading-relaxed text-[#111827] sm:text-base dark:text-[#F3F4F6]">
                                &ldquo;{currentTestimonial.quote}&rdquo;
                            </p>
                            <p className="mt-3 text-xs font-bold text-[#111827] dark:text-white">
                                {currentTestimonial.author} ·{' '}
                                <span className="font-normal text-[#6B7280]">
                                    {currentTestimonial.date}
                                </span>
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                setTestimonialIdx(
                                    (i) => (i + 1) % SEPATU_TESTIMONIALS.length,
                                )
                            }
                            aria-label="Testimoni berikutnya"
                            className="rounded-full p-2 text-[#4B5563] hover:bg-white dark:text-[#D1D5DB]"
                        >
                            <ChevronRight className="size-5" />
                        </button>
                    </div>
                </section>
            </main>

            {/* Olive-Sage Warm Brand Footer (sepatu.pdf Page 3) */}
            <footer className="border-t border-[#A5B184] bg-[#B8C396] text-[#1F2918] dark:border-[#242C28] dark:bg-[#171D1A] dark:text-[#E5E7EB]">
                <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
                    <div>
                        <p className="font-display text-lg font-extrabold">
                            {storeName}
                        </p>
                        {tenantStore?.description && (
                            <p className="mt-2.5 text-xs leading-relaxed opacity-85">
                                {tenantStore.description}
                            </p>
                        )}
                    </div>

                    <div>
                        <p className="text-sm font-bold">Produk Terlaris</p>
                        <ul className="mt-2.5 space-y-1.5 text-xs opacity-85">
                            {products.slice(0, 4).map((p) => (
                                <li key={p.id}>
                                    <Link
                                        href={`/product/${p.slug}`}
                                        className="hover:underline"
                                    >
                                        {p.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <p className="text-sm font-bold">Cara Belanja</p>
                        <ul className="mt-2.5 space-y-1.5 text-xs opacity-85">
                            <li>
                                <Link href="/cart" className="hover:underline">
                                    Keranjang &amp; Checkout
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/?promo=1"
                                    className="hover:underline"
                                >
                                    Promo &amp; Mega Sale
                                </Link>
                            </li>
                            <li>Bayar COD &amp; Transfer Bank</li>
                        </ul>
                    </div>

                    <div>
                        <p className="text-sm font-bold">Hubungi Kami</p>
                        {tenantStore?.address && (
                            <p className="mt-2.5 flex items-start gap-1.5 text-xs opacity-85">
                                <MapPin className="mt-0.5 size-3.5 shrink-0" />
                                {tenantStore.address}
                            </p>
                        )}
                        {waLink && (
                            <a
                                href={waLink}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold underline"
                            >
                                <MessageCircle className="size-3.5" />
                                WhatsApp {tenantStore?.whatsapp}
                            </a>
                        )}
                        <p className="mt-4 text-xs opacity-75">
                            Didukung oleh {appName}
                        </p>
                    </div>
                </div>
            </footer>

            {waLink && (
                <a
                    href={waLink}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Bantuan WhatsApp"
                    className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#3ED660] px-4 py-2.5 text-xs font-bold text-[#052E16] shadow-lg transition-transform hover:scale-105"
                >
                    <MessageCircle className="size-4.5" />
                    <span className="hidden sm:inline">Bantuan</span>
                </a>
            )}
        </div>
    );
}
