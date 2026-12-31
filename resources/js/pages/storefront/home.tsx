import { Head, Link, usePage } from '@inertiajs/react';
import {
    BadgePercent,
    BarChart3,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronUp,
    Flame,
    Gift,
    Layers,
    Package,
    PackageSearch,
    Play,
    Rss,
    ShieldCheck,
    Sparkles,
    Tag,
    Truck,
    Wallet,
    Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { ProductCard } from '@/components/storefront/product-card';
import { ProductImage } from '@/components/storefront/product-image';
import { StorefrontLayout } from '@/components/storefront/storefront-layout';
import {
    type QuickMenuTile,
    STOREFRONT_HERO_SLIDES,
    STOREFRONT_INFO_ARTICLES,
    STOREFRONT_MINI_PROMOS,
    STOREFRONT_QUICK_TILES,
    STOREFRONT_TRENDING_SEARCHES,
    STOREFRONT_VALUE_PILLARS,
    STOREFRONT_WIDE_SIDE_PROMO,
    type ValuePillar,
} from '@/data/storefront-dummy';
import { whatsappLink } from '@/lib/format';
import { cn } from '@/lib/utils';
import type {
    StoreCategory,
    StoreProduct,
    TenantStoreInfo,
} from '@/types/store';

function QuickTileIcon({ icon }: { icon: QuickMenuTile['icon'] }) {
    switch (icon) {
        case 'zap':
            return <Zap className="size-5" />;
        case 'tag':
            return <Tag className="size-5" />;
        case 'flame':
            return <Flame className="size-5" />;
        case 'sparkles':
            return <Sparkles className="size-5" />;
        case 'truck':
            return <Truck className="size-5" />;
        case 'shield':
            return <ShieldCheck className="size-5" />;
        case 'gift':
            return <Gift className="size-5" />;
        default:
            return <Package className="size-5" />;
    }
}

function PillarIcon({ icon }: { icon: ValuePillar['icon'] }) {
    switch (icon) {
        case 'layers':
            return <Layers className="size-6 text-[#FF8633]" />;
        case 'truck':
            return <Truck className="size-6 text-[#EF4444]" />;
        case 'shield-check':
            return <ShieldCheck className="size-6 text-[#0077FF]" />;
        case 'wallet':
            return <Wallet className="size-6 text-[#F59E0B]" />;
        default:
            return <BadgePercent className="size-6 text-[#0077FF]" />;
    }
}

function useCountdown(initialSeconds: number) {
    const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

    useEffect(() => {
        const timer = window.setInterval(() => {
            setSecondsLeft((prev) => (prev > 0 ? prev - 1 : initialSeconds));
        }, 1000);
        return () => window.clearInterval(timer);
    }, [initialSeconds]);

    const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
    const minutes = String(Math.floor((secondsLeft % 3600) / 60)).padStart(
        2,
        '0',
    );
    const seconds = String(secondsLeft % 60).padStart(2, '0');

    return { hours, minutes, seconds };
}

export default function StorefrontHome({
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
    const accent = tenantStore?.primary_color ?? '#0077FF';
    const storeName = tenantStore?.name ?? 'Toko Online';

    const [activeSlide, setActiveSlide] = useState(0);
    const [seoExpanded, setSeoExpanded] = useState(false);
    const { hours, minutes, seconds } = useCountdown(5 * 3600 + 1 * 60 + 52);

    useEffect(() => {
        const interval = window.setInterval(() => {
            setActiveSlide(
                (prev) => (prev + 1) % STOREFRONT_HERO_SLIDES.length,
            );
        }, 6500);
        return () => window.clearInterval(interval);
    }, []);

    const slide = STOREFRONT_HERO_SLIDES[activeSlide];
    const waLink = whatsappLink(
        tenantStore?.whatsapp,
        `Halo ${storeName}, saya ingin bertanya mengenai promo dan stok produk.`,
    );

    const flashSaleProducts = (() => {
        const discounted = products.filter(
            (p) => p.compare_at_price && p.compare_at_price > p.price,
        );
        return (discounted.length > 0 ? discounted : products).slice(0, 6);
    })();

    const viralProducts = (() => {
        const flashIds = new Set(flashSaleProducts.map((p) => p.id));
        const fresh = products.filter((p) => !flashIds.has(p.id));
        const combined = [...fresh, ...products];
        const unique: StoreProduct[] = [];
        const seen = new Set<number>();
        for (const item of combined) {
            if (!seen.has(item.id)) {
                seen.add(item.id);
                unique.push(item);
            }
            if (unique.length >= 6) {
                break;
            }
        }
        return unique;
    })();

    const categoryThumbnail = (slug: string, idx: number) => {
        const matchedProduct = products.find((p) => p.category?.slug === slug);
        if (matchedProduct?.image_url) {
            return matchedProduct.image_url;
        }
        return (
            STOREFRONT_TRENDING_SEARCHES[
                idx % STOREFRONT_TRENDING_SEARCHES.length
            ]?.imageUrl ?? null
        );
    };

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

    const gridHeading = search
        ? `Hasil Pencarian “${search}”`
        : activePromo
          ? 'Produk Promo & Harga Coret'
          : currentCategoryName
            ? `Kategori ${currentCategoryName}`
            : 'Rekomendasi Untukmu';

    return (
        <StorefrontLayout>
            <Head title={storeName} />

            {/* Band 1: Hero Promo Mosaic (Page 1: Left 8-col Carousel + Right 2-top / 1-bottom Promo Mosaic) */}
            <section className="mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6 sm:pt-5 lg:px-8">
                <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
                    {/* Left Main Carousel */}
                    <div className="relative overflow-hidden rounded-2xl bg-[#0F172A] text-white shadow-sm lg:col-span-8">
                        <div
                            className={cn(
                                'grid min-h-[260px] bg-gradient-to-br sm:min-h-[310px] sm:grid-cols-[1.15fr_0.85fr]',
                                slide.surfaceBg,
                            )}
                        >
                            <div className="flex flex-col justify-between p-5 sm:py-7 sm:pr-6 sm:pl-12">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="rounded-full bg-[#FFC713] px-3 py-1 text-xs font-extrabold text-[#111827]">
                                            {slide.badge}
                                        </span>
                                        {slide.priceTag && (
                                            <span className="rounded-full bg-[#EF4444] px-3 py-1 text-xs font-bold text-white">
                                                {slide.priceTag}
                                            </span>
                                        )}
                                    </div>

                                    <h1 className="mt-3.5 font-display text-2xl leading-tight font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl">
                                        {storeName}
                                    </h1>
                                    <p className="mt-1 font-display text-base font-bold text-[#FFC713] sm:text-lg">
                                        {slide.title}
                                    </p>
                                    <p className="mt-1.5 max-w-[46ch] text-xs leading-relaxed text-white/85 sm:text-sm">
                                        {tenantStore?.tagline &&
                                        activeSlide === 0
                                            ? tenantStore.tagline
                                            : slide.subtitle}
                                    </p>
                                </div>

                                <div className="mt-5 flex flex-wrap items-center gap-4">
                                    <Link
                                        href={slide.href}
                                        className="inline-flex items-center gap-2 rounded-xl border border-white/60 bg-white px-4 py-2 text-xs font-extrabold tracking-wide text-[#111827] shadow-xs transition-transform hover:scale-[1.02] sm:text-sm"
                                    >
                                        {slide.ctaLabel}
                                    </Link>
                                    <div className="flex items-center gap-1.5">
                                        {STOREFRONT_HERO_SLIDES.map(
                                            (s, idx) => (
                                                <button
                                                    key={s.id}
                                                    type="button"
                                                    onClick={() =>
                                                        setActiveSlide(idx)
                                                    }
                                                    aria-label={`Slide ${idx + 1}: ${s.title}`}
                                                    className={cn(
                                                        'h-2 rounded-full transition-all',
                                                        activeSlide === idx
                                                            ? 'w-6 bg-[#FFC713]'
                                                            : 'w-2 bg-white/45 hover:bg-white/75',
                                                    )}
                                                />
                                            ),
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="relative hidden overflow-hidden sm:block">
                                <img
                                    src={slide.imageUrl}
                                    alt={slide.title}
                                    className="h-full w-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-black/30" />
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                setActiveSlide(
                                    (prev) =>
                                        (prev -
                                            1 +
                                            STOREFRONT_HERO_SLIDES.length) %
                                        STOREFRONT_HERO_SLIDES.length,
                                )
                            }
                            aria-label="Banner sebelumnya"
                            className="absolute top-1/2 left-2.5 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-xs hover:bg-black/60 sm:inline-flex"
                        >
                            <ChevronLeft className="size-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() =>
                                setActiveSlide(
                                    (prev) =>
                                        (prev + 1) %
                                        STOREFRONT_HERO_SLIDES.length,
                                )
                            }
                            aria-label="Banner berikutnya"
                            className="absolute top-1/2 right-2.5 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-xs hover:bg-black/60 sm:inline-flex"
                        >
                            <ChevronRight className="size-4" />
                        </button>
                    </div>

                    {/* Right 2-Top + 1-Bottom Mosaic (Exact JakartaNotebook Page 1 Geometry) */}
                    <div className="grid grid-cols-2 gap-3 lg:col-span-4">
                        {STOREFRONT_MINI_PROMOS.map((mini, idx) => (
                            <Link
                                key={mini.id}
                                href={mini.href}
                                className={cn(
                                    'group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#EAECF0] p-3.5 transition-all hover:shadow-md dark:border-[#242D3C]',
                                    mini.surfaceBg,
                                )}
                            >
                                <div>
                                    <p
                                        className={cn(
                                            'line-clamp-2 text-xs leading-tight font-bold',
                                            idx === 1
                                                ? 'text-white'
                                                : 'text-[#111827] dark:text-white',
                                        )}
                                    >
                                        {mini.title}
                                    </p>
                                    <p className="mt-1.5 text-xs font-extrabold text-[#EF4444]">
                                        {mini.discountLabel}{' '}
                                        <span className="font-display text-lg">
                                            {mini.discountValue}
                                        </span>
                                    </p>
                                </div>
                                <img
                                    src={mini.imageUrl}
                                    alt={mini.title}
                                    className="mt-2 h-16 w-full rounded-xl object-cover transition-transform group-hover:scale-105"
                                />
                            </Link>
                        ))}

                        <Link
                            href={STOREFRONT_WIDE_SIDE_PROMO.href}
                            className="group col-span-2 flex items-center justify-between gap-3 overflow-hidden rounded-2xl border border-[#1E293B] bg-gradient-to-r from-[#111827] to-[#1E293B] p-4 text-white transition-all hover:shadow-md"
                        >
                            <div className="min-w-0">
                                <p className="text-xs font-medium text-[#CBD5E1]">
                                    {STOREFRONT_WIDE_SIDE_PROMO.eyebrow}
                                </p>
                                <p className="mt-0.5 font-display text-base font-extrabold text-white">
                                    {STOREFRONT_WIDE_SIDE_PROMO.title}
                                </p>
                                <span className="mt-2 inline-block rounded-lg bg-[#EF4444] px-2.5 py-0.5 text-xs font-extrabold text-white">
                                    {STOREFRONT_WIDE_SIDE_PROMO.highlight}
                                </span>
                            </div>
                            <img
                                src={STOREFRONT_WIDE_SIDE_PROMO.imageUrl}
                                alt={STOREFRONT_WIDE_SIDE_PROMO.title}
                                className="h-20 w-24 shrink-0 rounded-xl object-cover transition-transform group-hover:scale-105"
                            />
                        </Link>
                    </div>
                </div>

                {/* Announcement Bar (PENGUMUMAN) */}
                <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 rounded-xl border border-[#DCE7F5] bg-[#F0F5FB] px-4 py-2.5 text-center text-xs text-[#334155] dark:border-[#1E3A5F] dark:bg-[#101D2E] dark:text-[#E2E8F0]">
                    <span className="font-extrabold tracking-wide text-[#0F172A] uppercase dark:text-white">
                        PENGUMUMAN
                    </span>
                    <span>
                        Untuk bantuan tanya stok atau pengiriman WhatsApp
                        Customer Support:
                    </span>
                    {waLink && (
                        <a
                            href={waLink}
                            target="_blank"
                            rel="noreferrer"
                            className="font-bold text-[#0077FF] underline"
                        >
                            Klik di Sini
                        </a>
                    )}
                </div>
            </section>

            {/* Band 2: #SudahPastiMurahnya Quick Action Tiles (White Card Row) */}
            <section className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
                <h2 className="font-display text-lg font-extrabold text-[#111827] sm:text-xl dark:text-white">
                    #SudahPastiMurahnya
                </h2>
                <div className="mt-3 grid grid-cols-4 gap-2.5 sm:grid-cols-8 sm:gap-3">
                    {STOREFRONT_QUICK_TILES.map((tile) => (
                        <Link
                            key={tile.id}
                            href={tile.href}
                            className="group flex flex-col items-center text-center"
                        >
                            <span
                                className={cn(
                                    'flex size-16 items-center justify-center rounded-2xl border border-[#EAECEF] shadow-[0_2px_8px_0_rgba(15,23,42,0.04)] transition-transform group-hover:-translate-y-0.5 sm:size-[74px] dark:border-[#242D3C]',
                                    tile.accentBg,
                                )}
                            >
                                <QuickTileIcon icon={tile.icon} />
                            </span>
                            <span className="mt-2 text-xs leading-tight font-medium text-[#334155] group-hover:text-[#0077FF] dark:text-[#CBD5E1]">
                                {tile.label}
                            </span>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Band 3: Flash Sale on Clean White Canvas + Red Countdown Clock (Page 1 Exact Style) */}
            {flashSaleProducts.length > 0 && (
                <section
                    id="flash-sale"
                    className="mx-auto w-full max-w-7xl px-4 pt-8 sm:px-6 lg:px-8"
                >
                    <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                            <span className="flex size-8 items-center justify-center rounded-lg bg-[#FFF1F2] text-[#EF4444] dark:bg-[#2E1318]">
                                <Zap className="size-4.5 fill-[#EF4444]" />
                            </span>
                            <div>
                                <h2 className="font-display text-lg leading-tight font-extrabold text-[#111827] sm:text-xl dark:text-white">
                                    Flash Sale
                                </h2>
                                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                                    Promo Terbatas Hari Ini
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                            <span>Berakhir dalam</span>
                            <span className="rounded-md bg-[#EF4444] px-2 py-1 font-display font-bold text-white tabular-nums">
                                {hours}
                            </span>
                            <span className="font-bold text-[#EF4444]">:</span>
                            <span className="rounded-md bg-[#EF4444] px-2 py-1 font-display font-bold text-white tabular-nums">
                                {minutes}
                            </span>
                            <span className="font-bold text-[#EF4444]">:</span>
                            <span className="rounded-md bg-[#EF4444] px-2 py-1 font-display font-bold text-white tabular-nums">
                                {seconds}
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                        {flashSaleProducts.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                accentColor="#EF4444"
                                compact
                            />
                        ))}
                    </div>
                </section>
            )}

            {/* Band 4: Kategori Populer (White Photo Tiles matching Page 1) */}
            {categories.length > 0 && (
                <section
                    id="kategori-populer"
                    className="mx-auto w-full max-w-7xl px-4 pt-8 sm:px-6 lg:px-8"
                >
                    <div className="mb-3.5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <BarChart3 className="size-5 text-[#0077FF]" />
                            <h2 className="font-display text-lg font-extrabold text-[#111827] sm:text-xl dark:text-white">
                                Kategori Populer
                            </h2>
                        </div>
                        <Link
                            href="/"
                            className="text-xs font-bold text-[#0077FF] hover:underline"
                        >
                            Lihat Semua
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                        {categories.map((category, idx) => {
                            const active = activeCategory === category.slug;
                            return (
                                <Link
                                    key={category.id}
                                    href={categoryHref(category.slug)}
                                    className={cn(
                                        'group overflow-hidden rounded-2xl border bg-white p-2.5 text-center transition-all hover:shadow-md dark:bg-[#181F29]',
                                        active
                                            ? 'border-[#0077FF] ring-2 ring-[#0077FF]/20'
                                            : 'border-[#EAECF0] hover:border-[#0077FF]/50 dark:border-[#242D3C]',
                                    )}
                                >
                                    <ProductImage
                                        src={categoryThumbnail(
                                            category.slug,
                                            idx,
                                        )}
                                        alt={category.name}
                                        className="aspect-[4/3] w-full rounded-xl bg-[#F8FAFC] object-cover transition-transform duration-300 group-hover:scale-[1.03] dark:bg-[#11161F]"
                                    />
                                    <p className="mt-2.5 truncate text-xs font-bold text-[#111827] dark:text-white">
                                        {category.name}
                                    </p>
                                    <p className="text-xs text-[#64748B] tabular-nums dark:text-[#94A3B8]">
                                        {category.products_count ?? 0} Produk
                                    </p>
                                </Link>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* Band 5: Produk Viral (6 Tall 9:14 Showcase Reel Cards matching Page 1!) */}
            {viralProducts.length > 0 && (
                <section
                    id="produk-viral"
                    className="mx-auto w-full max-w-7xl px-4 pt-8 sm:px-6 lg:px-8"
                >
                    <div className="mb-3.5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <span className="flex size-6 items-center justify-center rounded-md bg-[#0077FF] text-white">
                                <Play className="size-3.5 fill-white" />
                            </span>
                            <h2 className="font-display text-lg font-extrabold text-[#111827] sm:text-xl dark:text-white">
                                Produk Viral Pilihan
                            </h2>
                        </div>
                        <Link
                            href="/#katalog-rekomendasi"
                            className="rounded-lg border border-[#E2E8F0] px-3 py-1 text-xs font-semibold text-[#0077FF] hover:border-[#0077FF] dark:border-[#242D3C]"
                        >
                            Lihat Semua
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                        {viralProducts.map((product, idx) => (
                            <Link
                                key={product.id}
                                href={`/product/${product.slug}`}
                                className="group block"
                            >
                                <div className="relative aspect-[9/13] overflow-hidden rounded-2xl bg-[#111827] shadow-xs">
                                    <ProductImage
                                        src={product.image_url}
                                        alt={product.name}
                                        className="h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                                    <span className="absolute top-2.5 right-2.5 flex size-7 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs">
                                        <Play className="size-3.5 fill-white" />
                                    </span>
                                    <div className="absolute right-3 bottom-3 left-3">
                                        {product.badge && (
                                            <span className="mb-1 inline-block rounded bg-[#0077FF] px-1.5 py-0.5 text-xs font-bold text-white">
                                                {product.badge}
                                            </span>
                                        )}
                                        <p className="line-clamp-2 font-display text-xs leading-snug font-extrabold text-white">
                                            {product.name}
                                        </p>
                                    </div>
                                </div>
                                <p className="mt-2 truncate text-xs font-semibold text-[#111827] group-hover:text-[#0077FF] dark:text-[#F1F5F9]">
                                    {product.name}
                                </p>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* Band 6: Lagi Banyak Dicari (5x2 Horizontal Mini-Cards matching Page 2) */}
            <section className="mx-auto w-full max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
                <div className="mb-3.5 flex items-center gap-2">
                    <Sparkles className="size-5 text-[#0077FF]" />
                    <h2 className="font-display text-lg font-extrabold text-[#111827] sm:text-xl dark:text-white">
                        Lagi Banyak Dicari
                    </h2>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                    {STOREFRONT_TRENDING_SEARCHES.map((item) => (
                        <Link
                            key={item.id}
                            href={
                                item.slug
                                    ? `/?category=${item.slug}`
                                    : `/?search=${encodeURIComponent(item.name)}`
                            }
                            className="group flex items-center gap-3 rounded-2xl border border-[#EAECF0] bg-white p-2.5 shadow-[0_2px_8px_0_rgba(15,23,42,0.03)] transition-all hover:border-[#0077FF]/50 hover:shadow-xs dark:border-[#242D3C] dark:bg-[#181F29]"
                        >
                            <ProductImage
                                src={item.imageUrl}
                                alt={item.name}
                                className="size-14 shrink-0 rounded-xl bg-[#F8FAFC] object-cover dark:bg-[#11161F]"
                            />
                            <div className="min-w-0">
                                <p className="truncate text-xs font-bold text-[#111827] group-hover:text-[#0077FF] dark:text-white">
                                    {item.name}
                                </p>
                                <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                                    {item.countLabel}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Band 7: Rekomendasi Untukmu (6-Column Filterable Grid matching Pages 2–3) */}
            <section
                id="katalog-rekomendasi"
                className="mx-auto w-full max-w-7xl px-4 pt-9 pb-8 sm:px-6 lg:px-8"
            >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                        <span className="flex size-7 items-center justify-center rounded-lg bg-[#EBF4FF] text-[#0077FF] dark:bg-[#102038]">
                            <Tag className="size-4" />
                        </span>
                        <h2 className="font-display text-lg font-extrabold text-[#111827] sm:text-xl dark:text-white">
                            {gridHeading}
                        </h2>
                        <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-xs font-bold text-[#334155] tabular-nums dark:bg-[#1E2530] dark:text-[#CBD5E1]">
                            {products.length} produk
                        </span>
                    </div>

                    {(search || activeCategory || activePromo) && (
                        <Link
                            href="/"
                            className="text-xs font-bold text-[#0077FF] hover:underline"
                        >
                            Reset Filter
                        </Link>
                    )}
                </div>

                {/* Filter Pills */}
                <div className="mb-5 flex flex-wrap items-center gap-2">
                    <Link
                        href={categoryHref(null, false)}
                        className={cn(
                            'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                            !activeCategory && !activePromo
                                ? 'border-[#0077FF] bg-[#0077FF] text-white'
                                : 'border-[#DCE3EE] bg-white text-[#334155] hover:border-[#0077FF] dark:border-[#242D3C] dark:bg-[#181F29] dark:text-[#CBD5E1]',
                        )}
                    >
                        Semua Produk
                    </Link>
                    <Link
                        href={categoryHref(null, true)}
                        className={cn(
                            'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                            activePromo
                                ? 'border-[#EF4444] bg-[#EF4444] text-white'
                                : 'border-[#FECACA] bg-[#FEF2F2] text-[#DC2626] hover:border-[#EF4444] dark:border-[#4A1C20] dark:bg-[#2E1318] dark:text-[#FCA5A5]',
                        )}
                    >
                        Promo &amp; Diskon
                    </Link>
                    {categories.map((category) => {
                        const active = activeCategory === category.slug;
                        return (
                            <Link
                                key={category.id}
                                href={categoryHref(category.slug)}
                                className={cn(
                                    'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                                    active
                                        ? 'border-[#0077FF] bg-[#0077FF] text-white'
                                        : 'border-[#DCE3EE] bg-white text-[#334155] hover:border-[#0077FF] dark:border-[#242D3C] dark:bg-[#181F29] dark:text-[#CBD5E1]',
                                )}
                            >
                                {category.name}
                            </Link>
                        );
                    })}
                </div>

                {products.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-16 text-center dark:border-[#2E3848] dark:bg-[#181F29]">
                        <PackageSearch className="mx-auto size-10 text-[#94A3B8]" />
                        <p className="mt-3 font-display text-lg font-bold text-[#111827] dark:text-white">
                            Belum ada produk yang cocok
                        </p>
                        <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
                            Coba kata kunci pencarian lain atau lihat semua
                            kategori toko.
                        </p>
                        <Link
                            href="/"
                            className="mt-5 inline-flex items-center rounded-xl bg-[#0077FF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#005FCC]"
                        >
                            Tampilkan Semua Produk
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                        {products.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                accentColor={accent}
                            />
                        ))}
                    </div>
                )}
            </section>

            {/* Band 8: Info Menarik (Page 3 Horizontal Article Cards) */}
            <section
                id="info-menarik"
                className="mx-auto w-full max-w-7xl px-4 pt-4 pb-10 sm:px-6 lg:px-8"
            >
                <div className="mb-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <Rss className="size-5 text-[#0077FF]" />
                        <h2 className="font-display text-lg font-extrabold text-[#111827] sm:text-xl dark:text-white">
                            Info Menarik {storeName}
                        </h2>
                    </div>
                    <Link
                        href="/#katalog-rekomendasi"
                        className="rounded-lg border border-[#E2E8F0] px-3 py-1 text-xs font-semibold text-[#0077FF] hover:border-[#0077FF] dark:border-[#242D3C]"
                    >
                        Lihat Semua
                    </Link>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
                    {STOREFRONT_INFO_ARTICLES.map((article) => (
                        <Link
                            key={article.id}
                            href={article.href}
                            className="group overflow-hidden rounded-2xl border border-[#EAECF0] bg-white transition-all hover:border-[#0077FF]/50 hover:shadow-xs dark:border-[#242D3C] dark:bg-[#181F29]"
                        >
                            <ProductImage
                                src={article.imageUrl}
                                alt={article.title}
                                className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                            <div className="p-3.5">
                                <p className="line-clamp-2 text-xs leading-snug font-bold text-[#111827] group-hover:text-[#0077FF] dark:text-white">
                                    {article.title}
                                </p>
                                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                                    {article.excerpt}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Band 9: 5 Centered Value Pillars + Store SEO Block (Page 3 Bottom) */}
            <section
                id="keunggulan-toko"
                className="border-t border-[#F1F5F9] bg-white dark:border-[#1E2530] dark:bg-[#0D1117]"
            >
                <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
                        {STOREFRONT_VALUE_PILLARS.map((pillar) => (
                            <div
                                key={pillar.id}
                                className="flex flex-col items-center text-center"
                            >
                                <span className="flex size-12 items-center justify-center rounded-2xl bg-[#F8FAFC] dark:bg-[#181F29]">
                                    <PillarIcon icon={pillar.icon} />
                                </span>
                                <h3 className="mt-3 font-display text-sm font-bold text-[#111827] dark:text-white">
                                    {pillar.title}
                                </h3>
                                <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                                    {pillar.description}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-10 border-t border-[#F1F5F9] pt-8 dark:border-[#1E2530]">
                        <h2 className="font-display text-base font-extrabold text-[#111827] sm:text-lg dark:text-white">
                            {storeName}, Belanja #SudahPastiMurahnya
                        </h2>
                        <p className="mt-2 text-xs leading-relaxed text-[#475569] sm:text-sm dark:text-[#94A3B8]">
                            {tenantStore?.description ||
                                `Selamat datang di ${storeName}, etalase belanja online terpercaya yang menyediakan produk kebutuhan harian, elektronik, perlengkapan rumah, hingga camilan favorit dengan harga bersahabat.`}
                        </p>

                        {seoExpanded && (
                            <div className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#475569] sm:text-sm dark:text-[#94A3B8]">
                                <p>
                                    Tak perlu ragu berbelanja di {storeName}{' '}
                                    karena setiap produk telah diperiksa stok
                                    serta dikemas dengan rapi sebelum dikirimkan
                                    ke alamat Anda.
                                </p>
                                <p>
                                    Pemesanan dapat dibayar melalui Bayar di
                                    Tempat (COD) maupun Transfer Bank, dan
                                    langsung terhubung ke WhatsApp resmi kami{' '}
                                    {tenantStore?.whatsapp ?? ''} untuk
                                    kemudahan konfirmasi.
                                </p>
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={() => setSeoExpanded((prev) => !prev)}
                            className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#0077FF] hover:underline"
                        >
                            {seoExpanded ? (
                                <>
                                    Tutup Selengkapnya
                                    <ChevronUp className="size-3.5" />
                                </>
                            ) : (
                                <>
                                    Baca Selengkapnya
                                    <ChevronDown className="size-3.5" />
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </section>
        </StorefrontLayout>
    );
}
