import { Form, Head, Link, usePage } from '@inertiajs/react';
import { AlertCircle, ArrowRight, Check, Globe, Store } from 'lucide-react';
import { useState } from 'react';
import { AuthCounterShell } from '@/components/auth/auth-counter-shell';
import GoogleLoginButton from '@/components/google-login-button';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import RecaptchaField, { resetRecaptcha } from '@/components/recaptcha-field';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { login } from '@/routes';
import { google as googleAuth } from '@/routes/auth';
import { store } from '@/routes/register';
import { PLAN_LABELS } from '@/types/store';

type Props = {
    passwordRules: string;
    googleEnabled: boolean;
    claimedSubdomain?: string | null;
    claimedPlan?: string;
    domainSuffix?: string;
    subdomainError?: string | null;
};

type PageProps = {
    recaptcha: { enabled: boolean; site_key: string | null };
};

function formatStoreTitle(slug: string): string {
    return slug
        .split('-')
        .filter(Boolean)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

export default function Register({
    passwordRules,
    googleEnabled,
    claimedSubdomain,
    claimedPlan = 'starter',
    domainSuffix = 'saas-toko-online.test',
    subdomainError,
}: Props) {
    const { recaptcha } = usePage<PageProps>().props;
    const [recaptchaToken, setRecaptchaToken] = useState('');
    const [subdomain, setSubdomain] = useState(claimedSubdomain ?? '');
    const [storeName, setStoreName] = useState(
        claimedSubdomain ? formatStoreTitle(claimedSubdomain) : '',
    );
    const [selectedPlan, setSelectedPlan] = useState(claimedPlan);

    const sanitizedSubdomain = subdomain
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '')
        .replace(/^-+|-+$/g, '');

    const hasSubdomain = sanitizedSubdomain.length > 0;
    const displayStoreName =
        storeName.trim() ||
        (hasSubdomain
            ? formatStoreTitle(sanitizedSubdomain)
            : 'Toko Pertamamu');
    const displayAddress = `${hasSubdomain ? sanitizedSubdomain : 'tokokamu'}.${domainSuffix}`;

    const loginHref = hasSubdomain
        ? login({ query: { subdomain: sanitizedSubdomain } })
        : login();

    const googleHref = hasSubdomain
        ? googleAuth.url('saas-toko-online.test', {
              query: {
                  subdomain: sanitizedSubdomain,
                  plan: selectedPlan,
                  ...(storeName.trim() ? { store_name: storeName.trim() } : {}),
              },
          })
        : googleAuth.url('saas-toko-online.test');

    const handleSubdomainChange = (rawValue: string) => {
        const cleaned = rawValue.toLowerCase().replace(/[^a-z0-9-]/g, '');
        setSubdomain(cleaned);
    };

    const leftPanel = (
        <div className="mx-auto w-full max-w-md space-y-6">
            <div>
                <h2 className="font-display text-3xl leading-[1.08] font-extrabold tracking-[-0.03em] text-[#181411] sm:text-4xl dark:text-[#FBF8F3]">
                    {hasSubdomain
                        ? 'Alamat tokomu siap didaftarkan.'
                        : 'Buka papan jualanmu sendiri hari ini.'}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#4E453D] dark:text-[#C9BEB4]">
                    {hasSubdomain
                        ? 'Sekali daftar, akun pemilik dan etalase tokomu langsung aktif bersama katalog produk awal.'
                        : 'Satu akun gratis untuk mengklaim subdomain, database terpisah, dan checkout langsung ke WhatsApp.'}
                </p>
            </div>

            {/* Live Store Fascia Plaque */}
            <div className="overflow-hidden rounded-2xl border border-[#D8CFC0] bg-white shadow-[0_24px_48px_-20px_rgba(24,20,17,0.16)] dark:border-[#362E27] dark:bg-[#211C18]">
                <div className="flex items-center justify-between gap-3 bg-[#0F766E] px-5 py-4 text-white">
                    <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/25 bg-white/15">
                            <Store className="size-4.5" />
                        </span>
                        <div className="min-w-0">
                            <p className="truncate font-display text-base font-bold">
                                {displayStoreName}
                            </p>
                            <p className="truncate text-xs text-white/85">
                                {displayAddress}
                            </p>
                        </div>
                    </div>
                    <span className="shrink-0 rounded-full border border-white/35 bg-white/10 px-2.5 py-0.5 text-xs font-semibold">
                        {PLAN_LABELS[selectedPlan] ?? 'Starter'}
                    </span>
                </div>

                <div className="divide-y divide-dashed divide-[#E5DDD0] px-5 dark:divide-[#362E27]">
                    <div className="flex items-center justify-between py-3.5 text-sm">
                        <span className="text-[#5C5248] dark:text-[#B5AAA0]">
                            Potongan komisi
                        </span>
                        <span className="font-display font-bold text-[#0F766E] tabular-nums dark:text-[#2DD4BF]">
                            0% (Rp0)
                        </span>
                    </div>
                    <div className="flex items-center justify-between py-3.5 text-sm">
                        <span className="text-[#5C5248] dark:text-[#B5AAA0]">
                            Database toko
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#181411] dark:text-[#FBF8F3]">
                            <Check className="size-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                            Terpisah otomatis
                        </span>
                    </div>
                    <div className="flex items-center justify-between py-3.5 text-sm">
                        <span className="text-[#5C5248] dark:text-[#B5AAA0]">
                            Katalog awal
                        </span>
                        <span className="font-semibold text-[#181411] dark:text-[#FBF8F3]">
                            Siap diedit setelah daftar
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );

    const headerAction = (
        <Button
            variant="outline"
            size="sm"
            className="border-[#181411] text-[#181411] hover:bg-[#181411] hover:text-[#FBF8F3] dark:border-[#D8CFC0] dark:text-[#FBF8F3] dark:hover:bg-[#FBF8F3] dark:hover:text-[#181411]"
            asChild
        >
            <Link href={loginHref}>Masuk</Link>
        </Button>
    );

    return (
        <>
            <Head title="Daftar Gratis — Tokoku" />

            <AuthCounterShell leftPanel={leftPanel} headerAction={headerAction}>
                <div className="rounded-2xl border border-[#D8CFC0] bg-white p-6 shadow-[0_24px_48px_-20px_rgba(24,20,17,0.14)] sm:p-8 dark:border-[#362E27] dark:bg-[#211C18]">
                    <div className="mb-6">
                        <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#181411] sm:text-3xl dark:text-[#FBF8F3]">
                            {hasSubdomain
                                ? 'Daftar & klaim tokomu'
                                : 'Buat akun pemilik toko'}
                        </h1>
                        <p className="mt-1.5 text-sm text-[#5C5248] dark:text-[#B5AAA0]">
                            Gratis untuk memulai.{' '}
                            {hasSubdomain
                                ? 'Link tokomu di bawah akan langsung terdaftar saat registrasi.'
                                : 'Isi alamat toko sekarang atau buat nanti di dashboard.'}
                        </p>
                    </div>

                    <Form
                        {...store.form()}
                        resetOnSuccess={['password', 'password_confirmation']}
                        disableWhileProcessing
                        onError={() => {
                            resetRecaptcha();
                            setRecaptchaToken('');
                        }}
                        className="flex flex-col gap-5"
                    >
                        {({ processing, errors }) => {
                            const activeSubdomainError =
                                errors.subdomain ??
                                (claimedSubdomain &&
                                sanitizedSubdomain === claimedSubdomain
                                    ? subdomainError
                                    : null);

                            return (
                                <>
                                    {/* Claimed Store Subdomain Box */}
                                    <div className="space-y-3.5 rounded-xl border border-dashed border-[#C7BCAE] bg-[#FAF6EE] p-4 dark:border-[#3D342C] dark:bg-[#171310]">
                                        <div className="grid gap-1.5">
                                            <div className="flex items-center justify-between gap-2">
                                                <Label
                                                    htmlFor="subdomain"
                                                    className="text-xs font-semibold tracking-wide text-[#9A3412] uppercase dark:text-[#FB923C]"
                                                >
                                                    Alamat Toko (Subdomain)
                                                </Label>
                                                <span className="text-xs text-[#6B5F53] dark:text-[#A3988D]">
                                                    {hasSubdomain
                                                        ? 'Aktif otomatis'
                                                        : 'Opsional'}
                                                </span>
                                            </div>
                                            <div className="flex items-center overflow-hidden rounded-lg border border-[#D8CFC0] bg-white px-3 focus-within:border-[#9A3412] focus-within:ring-2 focus-within:ring-[#9A3412]/15 dark:border-[#3D342C] dark:bg-[#211C18]">
                                                <Globe className="mr-2 size-4 shrink-0 text-[#7C7166]" />
                                                <input
                                                    id="subdomain"
                                                    name="subdomain"
                                                    type="text"
                                                    value={subdomain}
                                                    onChange={(e) =>
                                                        handleSubdomainChange(
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="namatokomu"
                                                    className="h-10 min-w-0 flex-1 bg-transparent text-sm font-semibold text-[#181411] outline-none placeholder:font-normal placeholder:text-[#8B7F73] dark:text-[#FBF8F3] dark:placeholder:text-[#7C7166]"
                                                />
                                                <span className="shrink-0 text-xs text-[#6B5F53] dark:text-[#A3988D]">
                                                    .{domainSuffix}
                                                </span>
                                            </div>
                                            {activeSubdomainError ? (
                                                <p className="flex items-center gap-1.5 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                                                    <AlertCircle className="size-3.5 shrink-0" />
                                                    {activeSubdomainError}
                                                </p>
                                            ) : (
                                                hasSubdomain && (
                                                    <p className="text-xs text-[#0F766E] dark:text-[#2DD4BF]">
                                                        Etalase akan dibuat di{' '}
                                                        <strong>
                                                            http://
                                                            {sanitizedSubdomain}
                                                            .{domainSuffix}
                                                        </strong>
                                                    </p>
                                                )
                                            )}
                                        </div>

                                        {hasSubdomain && (
                                            <>
                                                <div className="grid gap-1.5">
                                                    <Label
                                                        htmlFor="store_name"
                                                        className="text-xs font-semibold text-[#181411] dark:text-[#FBF8F3]"
                                                    >
                                                        Nama Toko
                                                    </Label>
                                                    <Input
                                                        id="store_name"
                                                        name="store_name"
                                                        type="text"
                                                        value={storeName}
                                                        onChange={(e) =>
                                                            setStoreName(
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder={formatStoreTitle(
                                                            sanitizedSubdomain,
                                                        )}
                                                        className="h-10 border-[#D8CFC0] bg-white text-sm text-[#181411] dark:border-[#3D342C] dark:bg-[#211C18] dark:text-[#FBF8F3]"
                                                    />
                                                    <InputError
                                                        message={
                                                            errors.store_name
                                                        }
                                                    />
                                                </div>

                                                <div className="grid gap-1.5">
                                                    <span className="text-xs font-semibold text-[#181411] dark:text-[#FBF8F3]">
                                                        Paket Pilihan
                                                    </span>
                                                    <input
                                                        type="hidden"
                                                        name="plan"
                                                        value={selectedPlan}
                                                    />
                                                    <div className="grid grid-cols-3 gap-1.5">
                                                        {(
                                                            [
                                                                'starter',
                                                                'pro',
                                                                'business',
                                                            ] as const
                                                        ).map((planId) => {
                                                            const active =
                                                                selectedPlan ===
                                                                planId;
                                                            return (
                                                                <button
                                                                    key={planId}
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setSelectedPlan(
                                                                            planId,
                                                                        )
                                                                    }
                                                                    className={cn(
                                                                        'rounded-lg border px-2 py-1.5 text-xs font-semibold transition-colors',
                                                                        active
                                                                            ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#042F2E]'
                                                                            : 'border-[#D8CFC0] bg-white text-[#4E453D] hover:border-[#181411] dark:border-[#3D342C] dark:bg-[#211C18] dark:text-[#C9BEB4]',
                                                                    )}
                                                                >
                                                                    {
                                                                        PLAN_LABELS[
                                                                            planId
                                                                        ]
                                                                    }
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                    <InputError
                                                        message={errors.plan}
                                                    />
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    <div className="grid gap-2">
                                        <Label
                                            htmlFor="name"
                                            className="text-sm font-semibold text-[#181411] dark:text-[#FBF8F3]"
                                        >
                                            Nama Lengkap
                                        </Label>
                                        <Input
                                            id="name"
                                            type="text"
                                            required
                                            autoFocus={!hasSubdomain}
                                            tabIndex={1}
                                            autoComplete="name"
                                            name="name"
                                            placeholder="Nama pemilik toko"
                                            className="h-11 border-[#D8CFC0] bg-[#FBF8F3] text-[#181411] placeholder:text-[#8B7F73] focus-visible:border-[#9A3412] focus-visible:ring-[#9A3412]/20 dark:border-[#3D342C] dark:bg-[#171310] dark:text-[#FBF8F3] dark:placeholder:text-[#7C7166]"
                                        />
                                        <InputError message={errors.name} />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label
                                            htmlFor="email"
                                            className="text-sm font-semibold text-[#181411] dark:text-[#FBF8F3]"
                                        >
                                            Alamat Email
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            required
                                            tabIndex={2}
                                            autoComplete="email"
                                            name="email"
                                            placeholder="nama@tokokamu.com"
                                            className="h-11 border-[#D8CFC0] bg-[#FBF8F3] text-[#181411] placeholder:text-[#8B7F73] focus-visible:border-[#9A3412] focus-visible:ring-[#9A3412]/20 dark:border-[#3D342C] dark:bg-[#171310] dark:text-[#FBF8F3] dark:placeholder:text-[#7C7166]"
                                        />
                                        <InputError message={errors.email} />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label
                                            htmlFor="password"
                                            className="text-sm font-semibold text-[#181411] dark:text-[#FBF8F3]"
                                        >
                                            Kata Sandi
                                        </Label>
                                        <PasswordInput
                                            id="password"
                                            required
                                            tabIndex={3}
                                            autoComplete="new-password"
                                            name="password"
                                            placeholder="Minimal 8 karakter"
                                            minLength={8}
                                            className="h-11 border-[#D8CFC0] bg-[#FBF8F3] text-[#181411] placeholder:text-[#8B7F73] focus-visible:border-[#9A3412] focus-visible:ring-[#9A3412]/20 dark:border-[#3D342C] dark:bg-[#171310] dark:text-[#FBF8F3] dark:placeholder:text-[#7C7166]"
                                        />
                                        <InputError message={errors.password} />
                                        <p className="text-xs text-[#6B5F53] dark:text-[#A3988D]">
                                            {passwordRules}
                                        </p>
                                    </div>

                                    <div className="grid gap-2">
                                        <Label
                                            htmlFor="password_confirmation"
                                            className="text-sm font-semibold text-[#181411] dark:text-[#FBF8F3]"
                                        >
                                            Konfirmasi Kata Sandi
                                        </Label>
                                        <PasswordInput
                                            id="password_confirmation"
                                            required
                                            tabIndex={4}
                                            autoComplete="new-password"
                                            name="password_confirmation"
                                            placeholder="Ulangi kata sandi"
                                            className="h-11 border-[#D8CFC0] bg-[#FBF8F3] text-[#181411] placeholder:text-[#8B7F73] focus-visible:border-[#9A3412] focus-visible:ring-[#9A3412]/20 dark:border-[#3D342C] dark:bg-[#171310] dark:text-[#FBF8F3] dark:placeholder:text-[#7C7166]"
                                        />
                                        <InputError
                                            message={
                                                errors.password_confirmation
                                            }
                                        />
                                    </div>

                                    {recaptcha.enabled &&
                                        recaptcha.site_key && (
                                            <>
                                                <input
                                                    type="hidden"
                                                    name="g-recaptcha-response"
                                                    value={recaptchaToken}
                                                />
                                                <RecaptchaField
                                                    siteKey={recaptcha.site_key}
                                                    error={errors.recaptcha}
                                                    onToken={setRecaptchaToken}
                                                />
                                            </>
                                        )}

                                    <Button
                                        type="submit"
                                        size="lg"
                                        disabled={processing}
                                        className="mt-1 h-11 w-full bg-[#9A3412] font-semibold text-[#FBF8F3] hover:bg-[#7C2D12] dark:bg-[#C2410C] dark:hover:bg-[#9A3412]"
                                        tabIndex={5}
                                        data-test="register-user-button"
                                    >
                                        {processing && <Spinner />}
                                        {hasSubdomain
                                            ? 'Buat Akun & Daftarkan Toko'
                                            : 'Buat Akun Gratis'}
                                        <ArrowRight className="size-4" />
                                    </Button>

                                    {googleEnabled && (
                                        <>
                                            <div className="relative text-center text-xs after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-[#E5DDD0] dark:after:border-[#362E27]">
                                                <span className="relative z-10 bg-white px-2.5 text-[#6B5F53] dark:bg-[#211C18] dark:text-[#A3988D]">
                                                    atau
                                                </span>
                                            </div>
                                            <GoogleLoginButton
                                                text="Daftar dengan Google"
                                                href={googleHref}
                                                className="h-11 border-[#D8CFC0] bg-[#FBF8F3] text-[#181411] hover:bg-[#F3ECE0] dark:border-[#3D342C] dark:bg-[#171310] dark:text-[#FBF8F3] dark:hover:bg-[#2A231E]"
                                            />
                                        </>
                                    )}

                                    <p className="pt-1 text-center text-sm text-[#5C5248] dark:text-[#B5AAA0]">
                                        Sudah punya akun?{' '}
                                        <TextLink
                                            href={loginHref}
                                            tabIndex={6}
                                            className="font-semibold text-[#9A3412] decoration-[#9A3412]/40 hover:text-[#7C2D12] dark:text-[#FB923C]"
                                        >
                                            Masuk di sini
                                        </TextLink>
                                    </p>
                                </>
                            );
                        }}
                    </Form>
                </div>
            </AuthCounterShell>
        </>
    );
}

Register.layout = null;
