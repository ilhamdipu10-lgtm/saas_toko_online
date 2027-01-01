import { Link, router, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    CreditCard,
    ExternalLink,
    LayoutGrid,
    LayoutTemplate,
    LogOut,
    Package,
    Settings,
    ShoppingBag,
    Store,
    Tags,
    UserCog,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { logout } from '@/routes';
import { edit as editProfile } from '@/routes/profile';
import { PLAN_LABELS, type ManagedStore } from '@/types/store';

export default function StoreAdminLayout({
    children,
}: {
    children: ReactNode;
}) {
    const page = usePage();
    const store = page.props.store as ManagedStore | undefined;
    const currentUrl = page.url;

    if (!store) {
        return <div className="min-h-screen bg-[#F7F8FA]">{children}</div>;
    }

    const navItems = [
        {
            title: 'Ringkasan',
            href: `/stores/${store.id}`,
            icon: LayoutGrid,
            exact: true,
        },
        {
            title: 'Produk',
            href: `/stores/${store.id}/products`,
            icon: Package,
        },
        {
            title: 'Kategori',
            href: `/stores/${store.id}/categories`,
            icon: Tags,
        },
        {
            title: 'Pesanan',
            href: `/stores/${store.id}/orders`,
            icon: ShoppingBag,
        },
        {
            title: 'Template',
            href: `/stores/${store.id}/templates`,
            icon: LayoutTemplate,
        },
        {
            title: 'Langganan',
            href: `/stores/${store.id}/billing`,
            icon: CreditCard,
        },
        {
            title: 'Pengaturan',
            href: `/stores/${store.id}/settings`,
            icon: Settings,
        },
    ];

    const subscription = store.subscription;
    const isBlocked = subscription ? !subscription.is_accessible : false;
    const banner = subscription ? (
        subscription.status === 'trialing' ? (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900">
                <span>
                    <strong className="font-semibold">Masa trial:</strong>{' '}
                    tersisa {subscription.days_left} hari (sampai{' '}
                    {subscription.ends_at_label ?? '-'}).
                </span>
                <Link
                    href={`/stores/${store.id}/billing`}
                    className="font-semibold text-sky-800 underline underline-offset-2 hover:text-sky-950"
                >
                    Lihat langganan
                </Link>
            </div>
        ) : subscription.status === 'past_due' || isBlocked ? (
            <div
                className={`mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
                    isBlocked
                        ? 'border-red-200 bg-red-50 text-red-900'
                        : 'border-amber-200 bg-amber-50 text-amber-900'
                }`}
            >
                <span className="inline-flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                    {isBlocked
                        ? 'Etalase publik sedang nonaktif karena langganan ditangguhkan.'
                        : `Pembayaran tertunda. Etalase masih aktif sampai ${subscription.grace_ends_at_label ?? '-'}.`}
                </span>
                <Link
                    href={`/stores/${store.id}/billing`}
                    className="font-semibold underline underline-offset-2"
                >
                    Bayar sekarang
                </Link>
            </div>
        ) : null
    ) : null;

    const isActive = (href: string, exact?: boolean) =>
        exact ? currentUrl === href : currentUrl.startsWith(href);

    return (
        <div className="flex min-h-screen bg-[#F7F8FA] text-slate-900 print:bg-white">
            {/* Desktop sidebar */}
            <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white md:flex print:hidden">
                <div className="border-b border-slate-100 p-5">
                    <div className="flex items-center gap-3">
                        <span className="flex size-10 items-center justify-center rounded-lg bg-blue-600 text-white">
                            <Store className="size-5" />
                        </span>
                        <div className="min-w-0">
                            <p className="truncate font-semibold">
                                {store.name}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                                {store.domain}
                            </p>
                        </div>
                    </div>
                    <Badge variant="secondary" className="mt-3">
                        Paket {PLAN_LABELS[store.plan] ?? store.plan}
                    </Badge>
                </div>

                <nav
                    className="flex-1 space-y-1 overflow-y-auto p-3"
                    aria-label="Kelola toko"
                >
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium',
                                isActive(item.href, item.exact)
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                            )}
                        >
                            <item.icon className="size-4.5" />
                            {item.title}
                        </Link>
                    ))}
                </nav>

                <div className="space-y-1 border-t border-slate-100 p-3">
                    <a
                        href={store.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    >
                        <ExternalLink className="size-4.5" />
                        Lihat Etalase
                    </a>
                    <Link
                        href={editProfile('saas-toko-online.test')}
                        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    >
                        <UserCog className="size-4.5" />
                        Pengaturan Akun
                    </Link>
                    <Link
                        href={logout()}
                        method="post"
                        as="button"
                        onClick={() => router.flushAll()}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    >
                        <LogOut className="size-4.5" />
                        Keluar
                    </Link>
                </div>
            </aside>

            <div className="min-w-0 flex-1">
                {/* Mobile header + horizontal nav */}
                <div className="sticky top-0 z-30 border-b border-slate-200 bg-white md:hidden print:hidden">
                    <div className="flex items-center justify-between px-4 py-3">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
                                <Store className="size-4.5" />
                            </span>
                            <div className="min-w-0 leading-tight">
                                <p className="truncate text-sm font-semibold">
                                    {store.name}
                                </p>
                                <p className="truncate text-[11px] text-slate-500">
                                    {store.domain}
                                </p>
                            </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                            <a
                                href={store.url}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                                aria-label="Lihat etalase"
                            >
                                <ExternalLink className="size-5" />
                            </a>
                            <Link
                                href={editProfile('saas-toko-online.test')}
                                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                                aria-label="Pengaturan akun"
                            >
                                <UserCog className="size-5" />
                            </Link>
                        </div>
                    </div>
                    <nav
                        className="flex gap-1 overflow-x-auto px-3 pb-3"
                        aria-label="Kelola toko"
                    >
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    'inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium',
                                    isActive(item.href, item.exact)
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-slate-100 text-slate-600',
                                )}
                            >
                                <item.icon className="size-3.5" />
                                {item.title}
                            </Link>
                        ))}
                    </nav>
                </div>

                <main className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-8 print:max-w-none print:p-0">
                    <div className="print:hidden">{banner}</div>
                    {children}
                </main>
            </div>
        </div>
    );
}
