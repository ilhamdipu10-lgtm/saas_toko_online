import { Link, router, usePage } from '@inertiajs/react';
import {
    CheckCircle2,
    ChevronDown,
    Clock,
    Flame,
    LayoutGrid,
    MapPin,
    MessageCircle,
    Moon,
    Search,
    ShieldCheck,
    ShoppingCart,
    Smartphone,
    Store,
    Sun,
    Tag,
    Truck,
    X,
} from 'lucide-react';
import { type FormEvent, type ReactNode, useState } from 'react';
import { STOREFRONT_OPERATIONAL_INFO } from '@/data/storefront-dummy';
import { useAppearance } from '@/hooks/use-appearance';
import { whatsappLink } from '@/lib/format';
import type { TenantStoreInfo } from '@/types/store';

export function StorefrontLayout({ children }: { children: ReactNode }) {
    const page = usePage();
    const tenantStore = page.props.tenantStore as TenantStoreInfo | null;
    const cartCount = (page.props.cartCount as number | undefined) ?? 0;
    const appName = (page.props.name as string | undefined) ?? 'Tokoku';
    const initialSearch = (page.props.search as string | undefined) ?? '';

    const [search, setSearch] = useState(initialSearch);
    const [newsletterEmail, setNewsletterEmail] = useState('');
    const [subscribed, setSubscribed] = useState(false);

    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';
    const accent = tenantStore?.primary_color ?? '#0077FF';
    const template = tenantStore?.template ?? 'marketplace';
    const storeName = tenantStore?.name ?? 'Toko Online';
    const waLink = whatsappLink(
        tenantStore?.whatsapp,
        `Halo ${storeName}, saya ingin bertanya tentang produk Anda.`,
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

    const handleSubscribe = (event: FormEvent) => {
        event.preventDefault();
        if (!newsletterEmail.trim()) {
            return;
        }
        setSubscribed(true);
        setNewsletterEmail('');
    };

    if (template === 'minimalist') {
        return (
            <div className="flex min-h-screen flex-col bg-white font-body text-[#18181B] antialiased dark:bg-[#09090B] dark:text-[#FAFAFA]">
                <header className="sticky top-0 z-40 border-b border-[#E4E4E7] bg-white/95 backdrop-blur-sm dark:border-[#27272A] dark:bg-[#09090B]/95">
                    <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                        <Link
                            href="/"
                            className="flex min-w-0 items-center gap-2.5"
                        >
                            <span
                                className="flex size-8 shrink-0 items-center justify-center rounded-full text-white"
                                style={{ backgroundColor: accent }}
                            >
                                <Store className="size-4" />
                            </span>
                            <span className="truncate font-display text-lg font-bold tracking-tight">
                                {storeName}
                            </span>
                        </Link>

                        <form
                            onSubmit={submitSearch}
                            className="hidden max-w-sm flex-1 md:block"
                            role="search"
                        >
                            <div className="flex h-9 items-center rounded-full border border-[#E4E4E7] bg-[#FAFAF9] px-3.5 focus-within:border-[#71717A] dark:border-[#27272A] dark:bg-[#18181B]">
                                <Search className="mr-2 size-3.5 text-[#71717A]" />
                                <input
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder={`Cari di ${storeName}…`}
                                    className="h-full w-full bg-transparent text-xs outline-none placeholder:text-[#A1A1AA]"
                                />
                                {search && (
                                    <button
                                        type="button"
                                        onClick={clearSearch}
                                        aria-label="Hapus pencarian"
                                        className="ml-1 text-[#71717A]"
                                    >
                                        <X className="size-3.5" />
                                    </button>
                                )}
                            </div>
                        </form>

                        <div className="flex shrink-0 items-center gap-2">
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
                                className="inline-flex size-9 items-center justify-center rounded-full border border-[#E4E4E7] text-[#52525B] hover:bg-[#F4F4F5] dark:border-[#27272A] dark:text-[#D4D4D8] dark:hover:bg-[#18181B]"
                            >
                                {isDark ? (
                                    <Sun className="size-4" />
                                ) : (
                                    <Moon className="size-4" />
                                )}
                            </button>
                            <Link
                                href="/cart"
                                className="inline-flex h-9 items-center gap-2 rounded-full px-4 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                                style={{ backgroundColor: accent }}
                                aria-label={`Keranjang (${cartCount} item)`}
                            >
                                <ShoppingCart className="size-3.5" />
                                <span>Keranjang</span>
                                <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[11px] font-bold tabular-nums">
                                    {cartCount}
                                </span>
                            </Link>
                        </div>
                    </div>
                </header>

                <main className="w-full flex-1">{children}</main>

                <footer className="border-t border-[#E4E4E7] bg-[#FAFAF9] dark:border-[#27272A] dark:bg-[#111113]">
                    <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6 lg:px-8">
                        <div>
                            <p className="font-display text-base font-bold">
                                {storeName}
                            </p>
                            {tenantStore?.description && (
                                <p className="mt-2 text-xs leading-relaxed text-[#71717A] dark:text-[#A1A1AA]">
                                    {tenantStore.description}
                                </p>
                            )}
                        </div>
                        <div className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                            <p className="font-semibold text-[#18181B] dark:text-white">
                                Belanja
                            </p>
                            <ul className="mt-2.5 space-y-1.5">
                                <li>
                                    <Link href="/" className="hover:underline">
                                        Semua Koleksi
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/?promo=1"
                                        className="hover:underline"
                                    >
                                        Koleksi Promo
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/cart"
                                        className="hover:underline"
                                    >
                                        Keranjang &amp; Checkout
                                    </Link>
                                </li>
                            </ul>
                        </div>
                        <div className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                            <p className="font-semibold text-[#18181B] dark:text-white">
                                Kontak
                            </p>
                            <ul className="mt-2.5 space-y-1.5">
                                {tenantStore?.address && (
                                    <li>{tenantStore.address}</li>
                                )}
                                {waLink && (
                                    <li>
                                        <a
                                            href={waLink}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="font-semibold underline"
                                        >
                                            WhatsApp {tenantStore?.whatsapp}
                                        </a>
                                    </li>
                                )}
                                <li>Didukung {appName}</li>
                            </ul>
                        </div>
                    </div>
                </footer>
            </div>
        );
    }

    if (template === 'catalog') {
        return (
            <div className="flex min-h-screen flex-col bg-[#FAF7F2] font-body text-[#1C1917] antialiased dark:bg-[#12100E] dark:text-[#FAFAF9]">
                <header className="sticky top-0 z-40 border-b border-[#E7E5E4] bg-white/95 backdrop-blur-sm dark:border-[#292524] dark:bg-[#1C1917]/95">
                    <div className="mx-auto flex h-15 w-full max-w-5xl items-center gap-3 px-4 sm:px-6 lg:px-8">
                        <Link
                            href="/"
                            className="flex min-w-0 items-center gap-2.5"
                        >
                            <span
                                className="flex size-8 shrink-0 items-center justify-center rounded-xl text-white"
                                style={{ backgroundColor: accent }}
                            >
                                <Store className="size-4" />
                            </span>
                            <span className="truncate font-display text-base font-extrabold">
                                {storeName}
                            </span>
                        </Link>

                        <form
                            onSubmit={submitSearch}
                            className="mx-auto hidden max-w-xs flex-1 sm:block"
                            role="search"
                        >
                            <div className="flex h-9 items-center rounded-xl border border-[#E7E5E4] bg-[#FAF7F2] px-3 focus-within:border-[#A8A29E] dark:border-[#292524] dark:bg-[#12100E]">
                                <Search className="mr-2 size-3.5 text-[#78716C]" />
                                <input
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Cari menu atau produk…"
                                    className="h-full w-full bg-transparent text-xs outline-none placeholder:text-[#A8A29E]"
                                />
                                {search && (
                                    <button
                                        type="button"
                                        onClick={clearSearch}
                                        aria-label="Hapus pencarian"
                                        className="ml-1 text-[#78716C]"
                                    >
                                        <X className="size-3.5" />
                                    </button>
                                )}
                            </div>
                        </form>

                        <div className="ml-auto flex shrink-0 items-center gap-2">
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
                                className="inline-flex size-9 items-center justify-center rounded-xl border border-[#E7E5E4] text-[#57534E] dark:border-[#292524] dark:text-[#D6D3D1]"
                            >
                                {isDark ? (
                                    <Sun className="size-4" />
                                ) : (
                                    <Moon className="size-4" />
                                )}
                            </button>
                            <Link
                                href="/cart"
                                className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
                                style={{ backgroundColor: accent }}
                                aria-label={`Keranjang (${cartCount} item)`}
                            >
                                <ShoppingCart className="size-3.5" />
                                <span>Order</span>
                                <span className="rounded-md bg-white/25 px-1.5 py-0.5 text-[11px] font-extrabold tabular-nums">
                                    {cartCount}
                                </span>
                            </Link>
                        </div>
                    </div>
                </header>

                <main className="w-full flex-1">{children}</main>

                <footer className="border-t border-[#E7E5E4] bg-white dark:border-[#292524] dark:bg-[#1C1917]">
                    <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-[#78716C] sm:px-6 lg:px-8 dark:text-[#A8A29E]">
                        <span>
                            <strong>{storeName}</strong>
                            {tenantStore?.address
                                ? ` • ${tenantStore.address}`
                                : ''}
                        </span>
                        <div className="flex items-center gap-4">
                            {waLink && (
                                <a
                                    href={waLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                                >
                                    WhatsApp Resmi
                                </a>
                            )}
                            <span>Didukung {appName}</span>
                        </div>
                    </div>
                </footer>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen flex-col bg-white font-body text-[#111827] antialiased selection:bg-[#0077FF] selection:text-white dark:bg-[#0D1117] dark:text-[#F1F5F9]">
            {/* Top Utility Strip (JakartaNotebook pattern) */}
            <div className="hidden border-b border-[#F1F5F9] bg-white text-xs text-[#64748B] sm:block dark:border-[#1E2530] dark:bg-[#0F141C] dark:text-[#94A3B8]">
                <div className="mx-auto flex h-9 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                        <Smartphone className="size-3.5 text-[#0077FF]" />
                        Banyak Promo Belanja Langsung di Toko Resmi
                    </span>

                    <div className="flex items-center gap-5">
                        <Link
                            href="/#keunggulan-toko"
                            className="inline-flex items-center gap-1.5 hover:text-[#0077FF]"
                        >
                            <CheckCircle2 className="size-3.5 text-[#0077FF]" />
                            Cara Belanja
                        </Link>
                        <Link
                            href="/#contact-center"
                            className="inline-flex items-center gap-1.5 hover:text-[#0077FF]"
                        >
                            <Truck className="size-3.5 text-[#FF8633]" />
                            Belanja ke Toko
                        </Link>
                        <span className="hidden items-center gap-1.5 md:inline-flex">
                            <ShieldCheck className="size-3.5 text-[#F59E0B]" />
                            100% Asli
                        </span>
                    </div>
                </div>
            </div>

            {/* Sticky Main Header */}
            <header className="sticky top-0 z-40 border-b border-[#EAECEF] bg-white/95 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] backdrop-blur-sm dark:border-[#1E2530] dark:bg-[#141922]/95">
                <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-2.5 px-4 sm:gap-4 sm:px-6 lg:px-8">
                    <Link
                        href="/"
                        className="flex min-w-0 flex-1 items-center gap-2.5 md:flex-none"
                    >
                        <span
                            className="flex size-9 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
                            style={{ backgroundColor: accent }}
                        >
                            <Store className="size-4.5" />
                        </span>
                        <span className="min-w-0 leading-tight">
                            <span className="block truncate font-display text-base font-extrabold tracking-tight text-[#0077FF] sm:max-w-[200px] sm:text-lg dark:text-[#60A5FA]">
                                {storeName}
                            </span>
                            <span className="hidden truncate text-xs font-medium text-[#64748B] sm:block dark:text-[#94A3B8]">
                                Sudah Pasti Murahnya
                            </span>
                        </span>
                    </Link>

                    {/* Desktop Search Pill (rounded like JakartaNotebook screenshot) */}
                    <form
                        onSubmit={submitSearch}
                        className="relative mx-auto hidden flex-1 md:block"
                        role="search"
                    >
                        <div className="flex h-10 w-full items-center rounded-xl border border-[#DCE1E8] bg-[#F8FAFC] px-3.5 transition-colors focus-within:border-[#0077FF] focus-within:bg-white dark:border-[#2C3544] dark:bg-[#1A212D] dark:focus-within:border-[#60A5FA]">
                            <input
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder={`Cari produk di ${storeName}…`}
                                className="h-full w-full bg-transparent text-sm text-[#111827] outline-none placeholder:text-[#94A3B8] dark:text-white dark:placeholder:text-[#64748B]"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={clearSearch}
                                    aria-label="Hapus pencarian"
                                    className="mr-1 rounded-full p-1 text-[#64748B] hover:bg-[#E2E8F0] dark:hover:bg-[#2A3342]"
                                >
                                    <X className="size-4" />
                                </button>
                            )}
                            <button
                                type="submit"
                                aria-label="Cari produk"
                                className="rounded-lg p-1.5 text-[#475569] transition-colors hover:text-[#0077FF] dark:text-[#CBD5E1]"
                            >
                                <Search className="size-4.5" />
                            </button>
                        </div>
                    </form>

                    {/* Store Location / Pickup Pill */}
                    <Link
                        href="/#contact-center"
                        className="hidden items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#F1F5F9] lg:inline-flex dark:text-[#CBD5E1] dark:hover:bg-[#1E2530]"
                    >
                        <MapPin className="size-4 shrink-0 text-[#0077FF]" />
                        <span className="max-w-[145px] truncate">
                            {tenantStore?.address || 'Mau belanja di mana?'}
                        </span>
                        <ChevronDown className="size-3.5 text-[#94A3B8]" />
                    </Link>

                    <nav className="ml-auto flex shrink-0 items-center gap-2">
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
                            className="inline-flex size-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#475569] transition-colors hover:border-[#0077FF] hover:text-[#0077FF] dark:border-[#263040] dark:bg-[#1C2330] dark:text-[#CBD5E1]"
                        >
                            {isDark ? (
                                <Sun className="size-4" />
                            ) : (
                                <Moon className="size-4" />
                            )}
                        </button>

                        <Link
                            href="/cart"
                            className="relative inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0077FF] px-3 text-xs font-semibold text-white tabular-nums transition-colors hover:bg-[#005FCC] sm:h-10 sm:gap-2 sm:px-4 sm:text-sm"
                            aria-label={`Keranjang (${cartCount} item)`}
                        >
                            <ShoppingCart className="size-4" />
                            <span>Keranjang</span>
                            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF8633] px-1.5 text-xs font-bold text-white shadow-xs">
                                {cartCount}
                            </span>
                        </Link>
                    </nav>
                </div>

                {/* Desktop 3rd Sub-Navigation Bar (Kategori v | What's New | Just Arrived | Voucher | Cuci Gudang) */}
                <div className="hidden border-t border-[#F1F5F9] bg-white md:block dark:border-[#1E2530] dark:bg-[#141922]">
                    <div className="mx-auto flex h-10 w-full max-w-7xl items-center gap-6 px-4 text-xs font-semibold text-[#334155] sm:px-6 lg:px-8 dark:text-[#CBD5E1]">
                        <Link
                            href="/#kategori-populer"
                            className="inline-flex items-center gap-1.5 text-[#0F172A] hover:text-[#0077FF] dark:text-white dark:hover:text-[#60A5FA]"
                        >
                            <LayoutGrid className="size-4 text-[#0077FF]" />
                            Kategori
                            <ChevronDown className="size-3.5 text-[#94A3B8]" />
                        </Link>
                        <Link
                            href="/#produk-viral"
                            className="inline-flex items-center gap-1.5 hover:text-[#0077FF]"
                        >
                            <span className="rounded bg-[#0077FF] px-1.5 py-0.5 text-xs font-bold text-white">
                                New
                            </span>
                            Produk Viral
                        </Link>
                        <Link
                            href="/#katalog-rekomendasi"
                            className="inline-flex items-center gap-1.5 hover:text-[#0077FF]"
                        >
                            Just Arrived
                        </Link>
                        <Link
                            href="/?promo=1"
                            className="inline-flex items-center gap-1.5 text-[#EB5400] hover:underline"
                        >
                            <Tag className="size-3.5" />
                            Promo Diskon
                        </Link>
                        <Link
                            href="/#flash-sale"
                            className="inline-flex items-center gap-1.5 hover:text-[#EB5400]"
                        >
                            <Flame className="size-3.5 text-[#EF4444]" />
                            Flash Sale
                        </Link>
                    </div>
                </div>

                {/* Mobile Search Row */}
                <form
                    onSubmit={submitSearch}
                    className="relative px-4 pb-3 md:hidden"
                    role="search"
                >
                    <div className="flex h-10 w-full items-center rounded-xl border border-[#DCE1E8] bg-[#F8FAFC] px-3 focus-within:border-[#0077FF] focus-within:bg-white dark:border-[#2C3544] dark:bg-[#1A212D]">
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={`Cari produk di ${storeName}…`}
                            className="h-full w-full bg-transparent text-sm text-[#111827] outline-none placeholder:text-[#94A3B8] dark:text-white"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={clearSearch}
                                aria-label="Hapus pencarian"
                                className="mr-1 rounded-full p-1 text-[#64748B]"
                            >
                                <X className="size-4" />
                            </button>
                        )}
                        <button
                            type="submit"
                            aria-label="Cari produk"
                            className="p-1 text-[#0077FF]"
                        >
                            <Search className="size-4.5" />
                        </button>
                    </div>
                </form>
            </header>

            <main className="w-full flex-1">{children}</main>

            {/* Page-4 Style Footer with Left Links + Newsletter & Right Elevated Blue-Headed Contact Center Card */}
            <footer
                id="contact-center"
                className="border-t border-[#EAECEF] bg-[#F6F8FB] dark:border-[#1E2530] dark:bg-[#11161F]"
            >
                <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
                    {/* Left Column: Store Badge + 3 Directory Columns + Newsletter */}
                    <div className="flex flex-col justify-between gap-8 lg:col-span-7">
                        <div>
                            <div className="flex items-center gap-2.5">
                                <span
                                    className="flex size-8 items-center justify-center rounded-lg text-white"
                                    style={{ backgroundColor: accent }}
                                >
                                    <Store className="size-4" />
                                </span>
                                <p className="font-display text-lg font-extrabold text-[#111827] dark:text-white">
                                    {storeName}
                                </p>
                            </div>
                            {tenantStore?.tagline && (
                                <p className="mt-1.5 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                                    {tenantStore.tagline}
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
                            <div>
                                <p className="text-sm font-bold text-[#111827] dark:text-white">
                                    Layanan Pelanggan
                                </p>
                                <ul className="mt-3 space-y-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
                                    <li>
                                        <Link
                                            href="/#keunggulan-toko"
                                            className="hover:text-[#0077FF]"
                                        >
                                            Bantuan &amp; Cara Belanja
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            href="/?promo=1"
                                            className="hover:text-[#0077FF]"
                                        >
                                            Promo &amp; Flash Sale
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            href="/cart"
                                            className="hover:text-[#0077FF]"
                                        >
                                            Keranjang &amp; Biaya Kirim
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            href="/"
                                            className="hover:text-[#0077FF]"
                                        >
                                            Indeks Produk
                                        </Link>
                                    </li>
                                </ul>
                            </div>

                            <div>
                                <p className="text-sm font-bold text-[#111827] dark:text-white">
                                    Tentang {storeName}
                                </p>
                                <ul className="mt-3 space-y-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
                                    <li>
                                        <Link
                                            href="/#keunggulan-toko"
                                            className="hover:text-[#0077FF]"
                                        >
                                            Profil Toko
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            href="/#kategori-populer"
                                            className="hover:text-[#0077FF]"
                                        >
                                            Kategori Populer
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            href="/#info-menarik"
                                            className="hover:text-[#0077FF]"
                                        >
                                            Info &amp; Tips Belanja
                                        </Link>
                                    </li>
                                </ul>
                            </div>

                            <div>
                                <p className="text-sm font-bold text-[#111827] dark:text-white">
                                    Hubungi Langsung
                                </p>
                                <ul className="mt-3 space-y-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
                                    {waLink && (
                                        <li>
                                            <a
                                                href={waLink}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1.5 font-semibold text-[#0077FF] hover:underline"
                                            >
                                                <MessageCircle className="size-3.5 text-[#16A34A]" />
                                                WhatsApp Resmi
                                            </a>
                                        </li>
                                    )}
                                    <li>
                                        <span>COD &amp; Transfer Bank</span>
                                    </li>
                                    <li>
                                        <span>Didukung {appName}</span>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        {/* Newsletter Subscribe Row (Page 4 JakartaNotebook) */}
                        <div className="pt-2">
                            <p className="text-base font-bold text-[#111827] dark:text-white">
                                Dapatkan{' '}
                                <span className="text-[#FF8633]">
                                    penawaran menarik
                                </span>{' '}
                                kami!{' '}
                                <span className="text-xs font-normal text-[#64748B]">
                                    Info promo &amp; restok mingguan
                                </span>
                            </p>
                            <form
                                onSubmit={handleSubscribe}
                                className="mt-3 flex flex-col gap-2.5 sm:flex-row"
                            >
                                <input
                                    type="email"
                                    value={newsletterEmail}
                                    onChange={(e) =>
                                        setNewsletterEmail(e.target.value)
                                    }
                                    placeholder="Email Anda"
                                    className="h-10 flex-1 rounded-xl border border-[#DCE1E8] bg-white px-4 text-sm text-[#111827] outline-none focus:border-[#0077FF] dark:border-[#2C3544] dark:bg-[#181F29] dark:text-white"
                                />
                                <button
                                    type="submit"
                                    className="h-10 shrink-0 rounded-xl bg-[#0077FF] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#005FCC]"
                                >
                                    Mulai Berlangganan
                                </button>
                            </form>
                            {subscribed && (
                                <p className="mt-2 text-xs font-semibold text-[#16A34A]">
                                    Terima kasih! Email Anda tercatat untuk info
                                    promo terbaru.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Elevated White Contact Center Card with Blue Top Strip */}
                    <div className="lg:col-span-5">
                        <div className="overflow-hidden rounded-2xl border border-[#E5E9F0] bg-white shadow-[0_14px_32px_-16px_rgba(15,23,42,0.16)] dark:border-[#242D3C] dark:bg-[#181F29]">
                            <div className="bg-gradient-to-r from-[#005FCC] to-[#0077FF] px-6 py-4 text-white">
                                <p className="font-display text-lg font-extrabold">
                                    Contact Center
                                </p>
                            </div>

                            <div className="space-y-5 p-6 text-xs">
                                <div>
                                    <p className="text-sm font-bold text-[#0077FF] dark:text-[#60A5FA]">
                                        Pembelian Online
                                    </p>
                                    <p className="mt-2 flex items-center gap-1.5 font-semibold text-[#111827] dark:text-white">
                                        <Clock className="size-3.5 text-[#64748B]" />
                                        Jam Operasional
                                    </p>
                                    <dl className="mt-1.5 space-y-1 text-[#475569] dark:text-[#94A3B8]">
                                        {STOREFRONT_OPERATIONAL_INFO.onlineHours.map(
                                            (row) => (
                                                <div
                                                    key={row.day}
                                                    className="flex justify-between gap-2"
                                                >
                                                    <dt>{row.day}</dt>
                                                    <dd className="font-medium text-[#111827] tabular-nums dark:text-white">
                                                        : {row.time}
                                                    </dd>
                                                </div>
                                            ),
                                        )}
                                    </dl>
                                    {waLink && tenantStore?.whatsapp && (
                                        <p className="mt-2.5 text-[#475569] dark:text-[#94A3B8]">
                                            Customer Service (WA):{' '}
                                            <a
                                                href={waLink}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="font-semibold text-[#0077FF] underline"
                                            >
                                                {tenantStore.whatsapp}
                                            </a>
                                        </p>
                                    )}
                                </div>

                                <div className="border-t border-[#F1F5F9] pt-4 dark:border-[#242D3C]">
                                    <p className="text-sm font-bold text-[#0077FF] dark:text-[#60A5FA]">
                                        Lokasi Belanja &amp; Pickup
                                    </p>
                                    <p className="mt-1.5 font-bold text-[#111827] dark:text-white">
                                        {tenantStore?.address ||
                                            'Pengiriman & Ambil di Toko Utama'}
                                    </p>
                                    <dl className="mt-1.5 space-y-1 text-[#475569] dark:text-[#94A3B8]">
                                        {STOREFRONT_OPERATIONAL_INFO.pickupHours.map(
                                            (row) => (
                                                <div
                                                    key={row.day}
                                                    className="flex justify-between gap-2"
                                                >
                                                    <dt>{row.day}</dt>
                                                    <dd className="tabular-nums">
                                                        : {row.time}
                                                    </dd>
                                                </div>
                                            ),
                                        )}
                                    </dl>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t border-[#E5E9F0] bg-[#F6F8FB] dark:border-[#1E2530] dark:bg-[#0D1117]">
                    <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-[#64748B] sm:px-6 lg:px-8 dark:text-[#94A3B8]">
                        <span>
                            Copyright, {new Date().getFullYear()} {storeName}.
                            All rights reserved.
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
                    aria-label="Butuh bantuan? Hubungi kami via WhatsApp"
                    className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-2 rounded-xl bg-[#0077FF] px-3.5 py-2.5 text-xs font-semibold text-white shadow-lg transition-transform hover:scale-105 hover:bg-[#005FCC]"
                >
                    <MessageCircle className="size-4.5 shrink-0" />
                    <span className="hidden leading-tight sm:inline">
                        Butuh bantuan?
                        <span className="block font-bold">Hubungi kami</span>
                    </span>
                </a>
            )}
        </div>
    );
}
