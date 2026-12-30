import { Link, router, usePage } from '@inertiajs/react';
import {
    MapPin,
    MessageCircle,
    Moon,
    Search,
    ShoppingCart,
    Store,
    Sun,
    X,
} from 'lucide-react';
import { type FormEvent, type ReactNode, useState } from 'react';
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
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';
    const accent = tenantStore?.primary_color ?? '#0F766E';
    const waLink = whatsappLink(
        tenantStore?.whatsapp,
        `Halo ${tenantStore?.name ?? 'toko'}, saya ingin bertanya tentang produk Anda.`,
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

    return (
        <div className="flex min-h-screen flex-col bg-[#FBF8F3] font-body text-[#181411] antialiased selection:bg-[#9A3412] selection:text-white dark:bg-[#120F0D] dark:text-[#F5EFE6]">
            <header className="sticky top-0 z-40 border-b border-[#E5DDD0] bg-[#FBF8F3]/95 backdrop-blur-sm dark:border-[#2E2722] dark:bg-[#120F0D]/95">
                <div className="mx-auto flex h-[68px] w-full max-w-7xl items-center gap-3 px-4 sm:gap-6 sm:px-6 lg:px-10">
                    <Link
                        href="/"
                        className="flex min-w-0 items-center gap-2.5"
                    >
                        <span
                            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-white"
                            style={{ backgroundColor: accent }}
                        >
                            <Store className="size-4.5" />
                        </span>
                        <span className="min-w-0 leading-tight">
                            <span className="block truncate font-display text-lg font-extrabold tracking-tight text-[#181411] dark:text-[#FBF8F3]">
                                {tenantStore?.name ?? 'Toko'}
                            </span>
                            {tenantStore?.tagline && (
                                <span className="hidden truncate text-xs text-[#6B5F53] sm:block dark:text-[#A3988D]">
                                    {tenantStore.tagline}
                                </span>
                            )}
                        </span>
                    </Link>

                    <form
                        onSubmit={submitSearch}
                        className="relative mx-auto hidden w-full max-w-md md:block"
                        role="search"
                    >
                        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#7C7166] dark:text-[#A3988D]" />
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={`Cari produk di ${tenantStore?.name ?? 'toko ini'}…`}
                            className="h-10 w-full rounded-full border border-[#D8CFC0] bg-white pr-9 pl-10 text-sm text-[#181411] outline-none placeholder:text-[#8B7F73] focus:border-[#181411] dark:border-[#3D342C] dark:bg-[#191512] dark:text-[#FBF8F3] dark:placeholder:text-[#7C7166] dark:focus:border-[#FBF8F3]"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={clearSearch}
                                aria-label="Hapus pencarian"
                                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#7C7166] hover:text-[#181411] dark:text-[#A3988D] dark:hover:text-white"
                            >
                                <X className="size-4" />
                            </button>
                        )}
                    </form>

                    <nav className="ml-auto flex items-center gap-2 sm:gap-3">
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
                            className="inline-flex size-9 items-center justify-center rounded-full border border-[#D8CFC0] bg-white text-[#4E453D] transition-colors hover:border-[#181411] hover:text-[#181411] dark:border-[#362E27] dark:bg-[#211C18] dark:text-[#C9BEB4] dark:hover:border-[#FBF8F3] dark:hover:text-[#FBF8F3]"
                        >
                            {isDark ? (
                                <Sun className="size-4" />
                            ) : (
                                <Moon className="size-4" />
                            )}
                        </button>
                        <Link
                            href="/cart"
                            className="relative inline-flex items-center gap-2 rounded-lg bg-[#181411] px-3.5 py-2 text-xs font-semibold text-[#FBF8F3] tabular-nums transition-colors hover:bg-[#2C2520] sm:text-sm dark:bg-[#FBF8F3] dark:text-[#181411] dark:hover:bg-[#EAE3D9]"
                            aria-label={`Keranjang (${cartCount} item)`}
                        >
                            <ShoppingCart className="size-4" />
                            <span>Keranjang</span>
                            <span
                                className="inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold text-white"
                                style={{ backgroundColor: accent }}
                            >
                                {cartCount}
                            </span>
                        </Link>
                    </nav>
                </div>

                <form
                    onSubmit={submitSearch}
                    className="relative px-4 pb-3 md:hidden"
                    role="search"
                >
                    <Search className="pointer-events-none absolute top-1/2 left-7 size-4 -translate-y-1/2 text-[#7C7166] dark:text-[#A3988D]" />
                    <input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Cari produk…"
                        className="h-10 w-full rounded-full border border-[#D8CFC0] bg-white pr-9 pl-10 text-sm text-[#181411] outline-none placeholder:text-[#8B7F73] focus:border-[#181411] dark:border-[#3D342C] dark:bg-[#191512] dark:text-[#FBF8F3] dark:placeholder:text-[#7C7166]"
                    />
                    {search && (
                        <button
                            type="button"
                            onClick={clearSearch}
                            aria-label="Hapus pencarian"
                            className="absolute top-1/2 right-7 -translate-y-1/2 text-[#7C7166] hover:text-[#181411] dark:text-[#A3988D]"
                        >
                            <X className="size-4" />
                        </button>
                    )}
                </form>
            </header>

            <main className="w-full flex-1">{children}</main>

            <footer className="border-t border-[#E5DDD0] bg-[#F4EDE2] dark:border-[#2E2722] dark:bg-[#161210]">
                <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-12 sm:grid-cols-3 sm:px-6 lg:px-10">
                    <div>
                        <p className="font-display text-lg font-extrabold text-[#181411] dark:text-[#FBF8F3]">
                            {tenantStore?.name ?? 'Toko'}
                        </p>
                        {tenantStore?.description && (
                            <p className="mt-2.5 text-sm leading-relaxed text-[#5C5248] dark:text-[#B5AAA0]">
                                {tenantStore.description}
                            </p>
                        )}
                    </div>
                    <div>
                        <p className="text-xs font-semibold tracking-wider text-[#181411] uppercase dark:text-[#FBF8F3]">
                            Hubungi kami
                        </p>
                        {waLink ? (
                            <a
                                href={waLink}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-3 flex items-center gap-2 text-sm font-medium text-[#4E453D] hover:text-[#181411] dark:text-[#C9BEB4] dark:hover:text-white"
                            >
                                <MessageCircle className="size-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" />
                                Chat WhatsApp {tenantStore?.whatsapp}
                            </a>
                        ) : (
                            <p className="mt-3 text-sm text-[#6B5F53] dark:text-[#A3988D]">
                                WhatsApp belum diatur penjual.
                            </p>
                        )}
                        {tenantStore?.address && (
                            <p className="mt-2.5 flex items-start gap-2 text-sm text-[#5C5248] dark:text-[#B5AAA0]">
                                <MapPin className="mt-0.5 size-4 shrink-0" />
                                {tenantStore.address}
                            </p>
                        )}
                    </div>
                    <div>
                        <p className="text-xs font-semibold tracking-wider text-[#181411] uppercase dark:text-[#FBF8F3]">
                            Belanja di sini
                        </p>
                        <ul className="mt-3 space-y-2 text-sm text-[#5C5248] dark:text-[#B5AAA0]">
                            <li>
                                <Link
                                    href="/"
                                    className="hover:text-[#181411] dark:hover:text-white"
                                >
                                    Katalog produk
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/cart"
                                    className="hover:text-[#181411] dark:hover:text-white"
                                >
                                    Keranjang &amp; checkout
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>
                <div className="border-t border-[#E5DDD0] dark:border-[#2E2722]">
                    <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-[#6B5F53] sm:px-6 lg:px-10 dark:text-[#A3988D]">
                        <span>
                            © {new Date().getFullYear()}{' '}
                            {tenantStore?.name ?? 'Toko'}. Seluruh hak cipta
                            dilindungi.
                        </span>
                        <span>Dibuat dengan {appName}</span>
                    </div>
                </div>
            </footer>

            {waLink && (
                <a
                    href={waLink}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Chat penjual lewat WhatsApp"
                    className="fixed right-4 bottom-4 z-40 flex size-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_12px_28px_-8px_rgba(0,0,0,0.35)] transition-transform hover:scale-105 sm:right-6 sm:bottom-6"
                >
                    <MessageCircle className="size-6" />
                </a>
            )}
        </div>
    );
}
