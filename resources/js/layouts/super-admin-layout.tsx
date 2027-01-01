import { Link, usePage } from '@inertiajs/react';
import {
    LogOut,
    ReceiptText,
    Settings,
    ShieldCheck,
    Store,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export default function SuperAdminLayout({
    children,
}: {
    children: ReactNode;
}) {
    const page = usePage();
    const currentUrl = page.url;
    const auth = page.props.auth as
        | { user?: { name?: string; email?: string } }
        | undefined;

    const navItems = [
        {
            title: 'Toko & Langganan',
            href: '/admin/stores',
            icon: Store,
        },
        {
            title: 'Riwayat Pembayaran',
            href: '/admin/payments',
            icon: ReceiptText,
        },
        {
            title: 'Pengaturan Akun',
            href: '/settings/profile',
            icon: Settings,
        },
    ];

    const isActive = (href: string) =>
        href === '/admin/stores'
            ? currentUrl === '/admin/stores' ||
              currentUrl.startsWith('/admin/stores/')
            : currentUrl.startsWith(href);

    return (
        <div className="flex min-h-screen bg-[#F5F7FA] text-slate-900 print:bg-white">
            <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white md:flex print:hidden">
                <div className="border-b border-slate-100 p-5">
                    <div className="flex items-center gap-3">
                        <span className="flex size-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                            <ShieldCheck className="size-5" />
                        </span>
                        <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">
                                Tokoku Admin
                            </p>
                            <p className="truncate text-xs text-slate-500">
                                Panel Pengelola Platform
                            </p>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 space-y-1 p-3">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                    active
                                        ? 'bg-slate-900 text-white'
                                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                                )}
                            >
                                <Icon className="size-4" />
                                {item.title}
                            </Link>
                        );
                    })}
                </nav>

                <div className="border-t border-slate-100 p-4">
                    <div className="mb-3 min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">
                            {auth?.user?.name ?? 'Super Admin'}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                            {auth?.user?.email ?? ''}
                        </p>
                    </div>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
                    >
                        <LogOut className="size-3.5" />
                        Keluar
                    </Link>
                </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 border-b border-slate-200 bg-white px-4 py-3 md:hidden print:hidden">
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <span className="flex size-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                                <ShieldCheck className="size-4" />
                            </span>
                            <span className="text-sm font-semibold">
                                Tokoku Super Admin
                            </span>
                        </div>
                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700"
                        >
                            <LogOut className="size-3.5" />
                            Keluar
                        </Link>
                    </div>
                    <nav className="mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5">
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    'shrink-0 rounded-md px-3 py-1.5 text-xs font-medium',
                                    isActive(item.href)
                                        ? 'bg-slate-900 text-white'
                                        : 'bg-slate-100 text-slate-600',
                                )}
                            >
                                {item.title}
                            </Link>
                        ))}
                    </nav>
                </header>

                <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 print:max-w-none print:p-0">
                    {children}
                </main>
            </div>
        </div>
    );
}
