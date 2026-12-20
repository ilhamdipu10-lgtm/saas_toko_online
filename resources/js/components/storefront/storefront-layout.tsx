import { Link, router, usePage } from '@inertiajs/react';
import { MapPin, MessageCircle, Search, ShoppingCart, Store } from 'lucide-react';
import { type FormEvent, type ReactNode, useState } from 'react';
import { whatsappLink } from '@/lib/format';
import type { TenantStoreInfo } from '@/types/store';

export function StorefrontLayout({ children }: { children: ReactNode }) {
    const page = usePage();
    const tenantStore = page.props.tenantStore as TenantStoreInfo | null;
    const cartCount = (page.props.cartCount as number | undefined) ?? 0;
    const appName = (page.props.name as string | undefined) ?? 'Tokoku';

    const [search, setSearch] = useState('');
    const accent = tenantStore?.primary_color ?? '#2563EB';
    const waLink = whatsappLink(
        tenantStore?.whatsapp,
        `Halo ${tenantStore?.name ?? 'toko'}, saya ingin bertanya tentang produk Anda.`,
    );

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        router.get(
            '/',
            search.trim() ? { search: search.trim() } : {},
            { preserveState: true, preserveScroll: true },
        );
    };

    return (
        <div className="flex min-h-screen flex-col bg-[#F7F8FA] text-slate-900">
            <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
                <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:gap-6 sm:px-6">
                    <Link href="/" className="flex min-w-0 items-center gap-2.5">
                        <span
                            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-white"
                            style={{ backgroundColor: accent }}
                        >
                            <Store className="size-5" />
                        </span>
                        <span className="min-w-0 leading-tight">
                            <span className="block truncate font-semibold">
                                {tenantStore?.name ?? 'Toko'}
                            </span>
                            {tenantStore?.tagline && (
                                <span className="hidden truncate text-xs text-slate-500 sm:block">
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
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Cari produk di toko ini…"
                            className="h-10 w-full rounded-full border border-slate-300 bg-slate-50 pr-4 pl-10 text-sm outline-none focus:border-slate-400 focus:bg-white"
                        />
                    </form>

                    <nav className="ml-auto flex items-center gap-1 sm:gap-2">
                        <Link
                            href="/"
                            className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 sm:block"
                        >
                            Beranda
                        </Link>
                        <Link
                            href="/cart"
                            className="relative inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                            aria-label={`Keranjang (${cartCount} item)`}
                        >
                            <ShoppingCart className="size-5" />
                            <span className="hidden sm:inline">Keranjang</span>
                            {cartCount > 0 && (
                                <span
                                    className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold text-white"
                                    style={{ backgroundColor: accent }}
                                >
                                    {cartCount}
                                </span>
                            )}
                        </Link>
                    </nav>
                </div>

                <form
                    onSubmit={submitSearch}
                    className="relative px-4 pb-3 md:hidden"
                    role="search"
                >
                    <Search className="pointer-events-none absolute top-1/2 left-7 size-4 -translate-y-1/2 text-slate-400" />
                    <input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Cari produk…"
                        className="h-10 w-full rounded-full border border-slate-300 bg-slate-50 pr-4 pl-10 text-sm outline-none focus:border-slate-400 focus:bg-white"
                    />
                </form>
            </header>

            <main className="w-full flex-1">{children}</main>

            <footer className="border-t border-slate-200 bg-white">
                <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6">
                    <div>
                        <p className="font-semibold">{tenantStore?.name ?? 'Toko'}</p>
                        {tenantStore?.description && (
                            <p className="mt-2 text-sm leading-relaxed text-slate-500">
                                {tenantStore.description}
                            </p>
                        )}
                    </div>
                    <div>
                        <p className="text-sm font-semibold">Hubungi kami</p>
                        {waLink ? (
                            <a
                                href={waLink}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-2 flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
                            >
                                <MessageCircle className="size-4" />
                                Chat WhatsApp {tenantStore?.whatsapp}
                            </a>
                        ) : (
                            <p className="mt-2 text-sm text-slate-500">
                                WhatsApp belum diatur penjual.
                            </p>
                        )}
                        {tenantStore?.address && (
                            <p className="mt-2 flex items-start gap-2 text-sm text-slate-600">
                                <MapPin className="mt-0.5 size-4 shrink-0" />
                                {tenantStore.address}
                            </p>
                        )}
                    </div>
                    <div>
                        <p className="text-sm font-semibold">Belanja di sini</p>
                        <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                            <li>
                                <Link href="/" className="hover:text-slate-900">
                                    Katalog produk
                                </Link>
                            </li>
                            <li>
                                <Link href="/cart" className="hover:text-slate-900">
                                    Keranjang & checkout
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>
                <div className="border-t border-slate-100">
                    <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-slate-400 sm:px-6">
                        <span>
                            © {new Date().getFullYear()} {tenantStore?.name ?? 'Toko'}. Seluruh hak
                            cipta dilindungi.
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
                    className="fixed right-4 bottom-4 z-40 flex size-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105 sm:right-6 sm:bottom-6"
                >
                    <MessageCircle className="size-6" />
                </a>
            )}
        </div>
    );
}
