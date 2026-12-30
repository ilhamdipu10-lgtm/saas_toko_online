import { Link } from '@inertiajs/react';
import { ArrowLeft, Moon, Store, Sun } from 'lucide-react';
import type { ReactNode } from 'react';
import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';
import { home } from '@/routes';

export function AuthCounterShell({
    leftPanel,
    children,
    headerAction,
}: {
    leftPanel: ReactNode;
    children: ReactNode;
    headerAction: ReactNode;
}) {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    return (
        <div className="flex min-h-screen flex-col bg-[#FBF8F3] font-body text-[#181411] antialiased selection:bg-[#9A3412] selection:text-white dark:bg-[#120F0D] dark:text-[#F5EFE6] dark:selection:bg-[#EA580C]">
            {/* Top Header Rail */}
            <header className="sticky top-0 z-40 border-b border-[#E5DDD0] bg-[#FBF8F3]/95 backdrop-blur-sm dark:border-[#2E2722] dark:bg-[#120F0D]/95">
                <div className="mx-auto flex h-[68px] w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
                    <div className="flex items-center gap-4">
                        <Link
                            href={home('saas-toko-online.test')}
                            className="flex items-center gap-2.5"
                        >
                            <span className="flex size-9 items-center justify-center rounded-lg bg-[#9A3412] font-display text-base font-extrabold text-[#FBF8F3] dark:bg-[#C2410C]">
                                <Store className="size-4.5" />
                            </span>
                            <span className="font-display text-xl font-extrabold tracking-tight text-[#181411] dark:text-[#FBF8F3]">
                                Tokoku
                            </span>
                        </Link>

                        <Link
                            href={home('saas-toko-online.test')}
                            className="hidden items-center gap-1.5 border-l border-[#E5DDD0] pl-4 text-xs font-medium text-[#5C5248] transition-colors hover:text-[#181411] sm:inline-flex dark:border-[#2E2722] dark:text-[#B5AAA0] dark:hover:text-[#FBF8F3]"
                        >
                            <ArrowLeft className="size-3.5" />
                            Kembali ke beranda
                        </Link>
                    </div>

                    <div className="flex items-center gap-3">
                        <div
                            className="inline-flex items-center rounded-full border border-[#D8CFC0] bg-[#F3ECE0] p-0.5 dark:border-[#362E27] dark:bg-[#1E1915]"
                            role="group"
                            aria-label="Pengaturan tampilan terang dan gelap"
                        >
                            <button
                                type="button"
                                onClick={() => updateAppearance('light')}
                                aria-label="Aktifkan Light Mode"
                                aria-pressed={!isDark}
                                className={cn(
                                    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                                    !isDark
                                        ? 'bg-white text-[#181411] shadow-xs dark:bg-[#2F2721] dark:text-[#FBF8F3]'
                                        : 'text-[#6B5F53] hover:text-[#181411] dark:text-[#A3988D] dark:hover:text-[#FBF8F3]',
                                )}
                            >
                                <Sun className="size-3.5 text-[#B45309]" />
                                <span className="hidden sm:inline">Light</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => updateAppearance('dark')}
                                aria-label="Aktifkan Dark Mode"
                                aria-pressed={isDark}
                                className={cn(
                                    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                                    isDark
                                        ? 'bg-[#181411] text-[#FBF8F3] shadow-xs dark:bg-[#9A3412] dark:text-white'
                                        : 'text-[#6B5F53] hover:text-[#181411] dark:text-[#A3988D] dark:hover:text-[#FBF8F3]',
                                )}
                            >
                                <Moon className="size-3.5 text-[#5C5248] dark:text-[#FDE68A]" />
                                <span className="hidden sm:inline">Dark</span>
                            </button>
                        </div>

                        {headerAction}
                    </div>
                </div>
            </header>

            {/* Two-Column Counter Split */}
            <main className="mx-auto grid w-full max-w-7xl flex-1 lg:grid-cols-[0.92fr_1.08fr]">
                {/* Left Counter Tray */}
                <aside className="order-2 flex flex-col justify-start border-t border-[#E5DDD0] bg-[#F4EDE2] px-4 py-10 sm:px-6 lg:order-1 lg:border-t-0 lg:border-r lg:px-10 lg:py-16 dark:border-[#2E2722] dark:bg-[#1A1613]">
                    <div className="lg:sticky lg:top-24">{leftPanel}</div>
                </aside>

                {/* Right Ticket Form Pane */}
                <section className="order-1 flex flex-col justify-start px-4 py-10 sm:px-6 lg:order-2 lg:px-12 lg:py-16">
                    <div className="mx-auto w-full max-w-md">{children}</div>
                </section>
            </main>

            {/* Minimal Footer Rail */}
            <footer className="border-t border-[#E5DDD0] bg-[#F4EDE2] dark:border-[#2E2722] dark:bg-[#161210]">
                <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-[#6B5F53] sm:px-6 lg:px-10 dark:text-[#A3988D]">
                    <span>
                        © {new Date().getFullYear()} Tokoku — Platform Toko
                        Online Multi-Tenant.
                    </span>
                    <span>
                        0% Komisi • Database Terisolasi • Checkout WhatsApp
                    </span>
                </div>
            </footer>
        </div>
    );
}
