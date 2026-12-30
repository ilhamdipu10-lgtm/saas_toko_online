import { Link } from '@inertiajs/react';
import { Moon, Store, Sun } from 'lucide-react';
import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    return (
        <div className="flex min-h-svh flex-col bg-[#FBF8F3] font-body text-[#181411] antialiased dark:bg-[#120F0D] dark:text-[#F5EFE6]">
            <header className="border-b border-[#E5DDD0] bg-[#FBF8F3] dark:border-[#2E2722] dark:bg-[#120F0D]">
                <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
                    <Link
                        href={home('saas-toko-online.test')}
                        className="flex items-center gap-2.5"
                    >
                        <span className="flex size-9 items-center justify-center rounded-lg bg-[#9A3412] font-display text-base font-extrabold text-[#FBF8F3] dark:bg-[#C2410C]">
                            <Store className="size-4.5" />
                        </span>
                        <span className="font-display text-lg font-extrabold tracking-tight">
                            Tokoku
                        </span>
                    </Link>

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
                                'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                                !isDark
                                    ? 'bg-white text-[#181411] shadow-xs dark:bg-[#2F2721] dark:text-[#FBF8F3]'
                                    : 'text-[#6B5F53] dark:text-[#A3988D]',
                            )}
                        >
                            <Sun className="size-3.5 text-[#B45309]" />
                        </button>
                        <button
                            type="button"
                            onClick={() => updateAppearance('dark')}
                            aria-label="Aktifkan Dark Mode"
                            aria-pressed={isDark}
                            className={cn(
                                'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                                isDark
                                    ? 'bg-[#181411] text-[#FBF8F3] shadow-xs dark:bg-[#9A3412] dark:text-white'
                                    : 'text-[#6B5F53] dark:text-[#A3988D]',
                            )}
                        >
                            <Moon className="size-3.5 text-[#5C5248] dark:text-[#FDE68A]" />
                        </button>
                    </div>
                </div>
            </header>

            <div className="flex flex-1 flex-col items-center justify-center p-6 md:p-10">
                <div className="w-full max-w-md rounded-2xl border border-[#D8CFC0] bg-white p-6 shadow-[0_24px_48px_-20px_rgba(24,20,17,0.14)] sm:p-8 dark:border-[#362E27] dark:bg-[#211C18]">
                    <div className="mb-6 space-y-2 text-center">
                        <h1 className="font-display text-2xl font-bold tracking-tight text-[#181411] dark:text-[#FBF8F3]">
                            {title}
                        </h1>
                        {description && (
                            <p className="text-sm leading-relaxed text-[#5C5248] dark:text-[#B5AAA0]">
                                {description}
                            </p>
                        )}
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
