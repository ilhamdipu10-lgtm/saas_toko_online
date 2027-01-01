import { Form, Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Check, Store } from 'lucide-react';
import { useState } from 'react';
import { AuthCounterShell } from '@/components/auth/auth-counter-shell';
import GoogleLoginButton from '@/components/google-login-button';
import InputError from '@/components/input-error';
import PasskeyVerify from '@/components/passkey-verify';
import PasswordInput from '@/components/password-input';
import RecaptchaField, { resetRecaptcha } from '@/components/recaptcha-field';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { google as googleAuth } from '@/routes/auth';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    error?: string;
    canResetPassword: boolean;
    googleEnabled: boolean;
    claimedSubdomain?: string | null;
    claimedPlan?: string;
};

type PageProps = {
    recaptcha: { enabled: boolean; site_key: string | null };
};

export default function Login({
    status,
    error,
    canResetPassword,
    googleEnabled,
    claimedSubdomain,
    claimedPlan = 'standard',
}: Props) {
    const { recaptcha } = usePage<PageProps>().props;
    const [recaptchaToken, setRecaptchaToken] = useState('');

    const registerHref = claimedSubdomain
        ? register({
              query: {
                  subdomain: claimedSubdomain,
                  ...(claimedPlan !== 'standard' ? { plan: claimedPlan } : {}),
              },
          })
        : register();

    const centralHost =
        typeof window !== 'undefined'
            ? window.location.host
            : 'saas-toko-online.test';
    const googleHref = googleAuth.url(centralHost);

    const leftPanel = (
        <div className="mx-auto w-full max-w-md space-y-6">
            <div>
                <h2 className="font-display text-3xl leading-[1.08] font-extrabold tracking-[-0.03em] text-[#181411] sm:text-4xl dark:text-[#FBF8F3]">
                    Masuk ke papan kelola tokomu.
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#4E453D] dark:text-[#C9BEB4]">
                    Pantau pesanan masuk, perbarui katalog dan stok, serta atur
                    tampilan etalase dari satu dashboard pemilik.
                </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#D8CFC0] bg-white shadow-[0_24px_48px_-20px_rgba(24,20,17,0.16)] dark:border-[#362E27] dark:bg-[#211C18]">
                <div className="flex items-center justify-between bg-[#0F766E] px-5 py-4 text-white">
                    <div className="flex items-center gap-3">
                        <span className="flex size-9 items-center justify-center rounded-lg border border-white/25 bg-white/15">
                            <Store className="size-4.5" />
                        </span>
                        <div>
                            <p className="font-display text-base font-bold">
                                Ringkasan Panel Pemilik
                            </p>
                            <p className="text-xs text-white/85">
                                Terhubung ke seluruh tokomu
                            </p>
                        </div>
                    </div>
                    <span className="rounded-full border border-white/35 bg-white/10 px-2.5 py-0.5 text-xs font-semibold">
                        0% Komisi
                    </span>
                </div>

                <div className="divide-y divide-dashed divide-[#E5DDD0] px-5 dark:divide-[#362E27]">
                    {[
                        {
                            title: 'Kelola produk, kategori & harga promo',
                            detail: 'Atur stok, foto produk, dan harga coret secara langsung',
                        },
                        {
                            title: 'Proses order Baru → Diproses → Selesai',
                            detail: 'Setiap checkout pembeli langsung tercatat rapi',
                        },
                        {
                            title: 'Atur warna etalase & nomor WhatsApp',
                            detail: 'Sesuaikan identitas toko tanpa downtime',
                        },
                    ].map((item) => (
                        <div
                            key={item.title}
                            className="flex items-start gap-3 py-4"
                        >
                            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#0F766E]/10 text-[#0F766E] dark:bg-[#14B8A6]/15 dark:text-[#2DD4BF]">
                                <Check className="size-3.5" />
                            </span>
                            <div>
                                <p className="text-sm font-semibold text-[#181411] dark:text-[#FBF8F3]">
                                    {item.title}
                                </p>
                                <p className="mt-0.5 text-xs text-[#6B5F53] dark:text-[#A3988D]">
                                    {item.detail}
                                </p>
                            </div>
                        </div>
                    ))}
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
            <Link href={registerHref}>
                Daftar Gratis
                <ArrowRight className="size-3.5" />
            </Link>
        </Button>
    );

    return (
        <>
            <Head title="Masuk — Tokoku" />

            <AuthCounterShell leftPanel={leftPanel} headerAction={headerAction}>
                <div className="rounded-2xl border border-[#D8CFC0] bg-white p-6 shadow-[0_24px_48px_-20px_rgba(24,20,17,0.14)] sm:p-8 dark:border-[#362E27] dark:bg-[#211C18]">
                    <div className="mb-6">
                        <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#181411] sm:text-3xl dark:text-[#FBF8F3]">
                            Masuk ke akunmu
                        </h1>
                        <p className="mt-1.5 text-sm text-[#5C5248] dark:text-[#B5AAA0]">
                            Masukkan email dan kata sandi untuk mengelola toko
                            onlinemu.
                        </p>
                    </div>

                    {status && (
                        <div className="mb-5 rounded-xl border border-[#0F766E]/30 bg-[#CCFBF1]/60 px-3.5 py-2.5 text-sm font-medium text-[#115E59] dark:border-[#14B8A6]/40 dark:bg-[#134E4A]/40 dark:text-[#5EEAD4]">
                            {status}
                        </div>
                    )}

                    {claimedSubdomain && (
                        <div className="mb-5 rounded-xl border border-dashed border-[#0F766E]/45 bg-[#FAF6EE] px-3.5 py-3 text-xs text-[#4E453D] dark:border-[#14B8A6]/40 dark:bg-[#171310] dark:text-[#C9BEB4]">
                            Belum punya akun?{' '}
                            <Link
                                href={registerHref}
                                className="font-semibold text-[#9A3412] underline underline-offset-4 dark:text-[#FB923C]"
                            >
                                Daftar sekarang
                            </Link>{' '}
                            untuk langsung mengklaim alamat{' '}
                            <strong className="text-[#181411] dark:text-[#FBF8F3]">
                                {claimedSubdomain}.saas-toko-online.test
                            </strong>
                            .
                        </div>
                    )}

                    <PasskeyVerify
                        label="Masuk dengan Passkey"
                        loadingLabel="Memverifikasi passkey..."
                        separator="Atau lanjutkan dengan email"
                        buttonClassName="border-[#D8CFC0] bg-[#FBF8F3] text-[#181411] hover:bg-[#F3ECE0] dark:border-[#3D342C] dark:bg-[#171310] dark:text-[#FBF8F3] dark:hover:bg-[#2A231E]"
                        separatorBgClassName="bg-white text-[#6B5F53] dark:bg-[#211C18] dark:text-[#A3988D]"
                    />

                    <Form
                        {...store.form()}
                        resetOnSuccess={['password']}
                        onError={() => {
                            resetRecaptcha();
                            setRecaptchaToken('');
                        }}
                        className="flex flex-col gap-5"
                    >
                        {({ processing, errors }) => (
                            <>
                                {error && (
                                    <div className="rounded-xl border border-[#9A3412]/35 bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#991B1B] dark:border-[#EA580C]/40 dark:bg-[#451A13]/40 dark:text-[#FCA5A5]">
                                        {error}
                                    </div>
                                )}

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
                                        name="email"
                                        required
                                        autoFocus
                                        tabIndex={1}
                                        autoComplete="email"
                                        placeholder="nama@tokokamu.com"
                                        className="h-11 border-[#D8CFC0] bg-[#FBF8F3] text-[#181411] placeholder:text-[#8B7F73] focus-visible:border-[#9A3412] focus-visible:ring-[#9A3412]/20 dark:border-[#3D342C] dark:bg-[#171310] dark:text-[#FBF8F3] dark:placeholder:text-[#7C7166]"
                                    />
                                    <InputError message={errors.email} />
                                </div>

                                <div className="grid gap-2">
                                    <div className="flex items-center">
                                        <Label
                                            htmlFor="password"
                                            className="text-sm font-semibold text-[#181411] dark:text-[#FBF8F3]"
                                        >
                                            Kata Sandi
                                        </Label>
                                        {canResetPassword && (
                                            <TextLink
                                                href={request()}
                                                className="ml-auto text-xs font-medium text-[#9A3412] decoration-[#9A3412]/40 hover:text-[#7C2D12] dark:text-[#FB923C]"
                                                tabIndex={5}
                                            >
                                                Lupa kata sandi?
                                            </TextLink>
                                        )}
                                    </div>
                                    <PasswordInput
                                        id="password"
                                        name="password"
                                        required
                                        tabIndex={2}
                                        autoComplete="current-password"
                                        placeholder="Masukkan kata sandi"
                                        className="h-11 border-[#D8CFC0] bg-[#FBF8F3] text-[#181411] placeholder:text-[#8B7F73] focus-visible:border-[#9A3412] focus-visible:ring-[#9A3412]/20 dark:border-[#3D342C] dark:bg-[#171310] dark:text-[#FBF8F3] dark:placeholder:text-[#7C7166]"
                                    />
                                    <InputError message={errors.password} />
                                </div>

                                <div className="flex items-center space-x-2.5">
                                    <Checkbox
                                        id="remember"
                                        name="remember"
                                        tabIndex={3}
                                        className="border-[#C7BCAE] data-[state=checked]:border-[#9A3412] data-[state=checked]:bg-[#9A3412] dark:border-[#4E453D]"
                                    />
                                    <Label
                                        htmlFor="remember"
                                        className="text-sm font-normal text-[#4E453D] dark:text-[#C9BEB4]"
                                    >
                                        Ingat saya di perangkat ini
                                    </Label>
                                </div>

                                {recaptcha.enabled && recaptcha.site_key && (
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
                                    className="mt-1 h-11 w-full bg-[#9A3412] font-semibold text-[#FBF8F3] hover:bg-[#7C2D12] dark:bg-[#C2410C] dark:hover:bg-[#9A3412]"
                                    tabIndex={4}
                                    disabled={processing}
                                    data-test="login-button"
                                >
                                    {processing && <Spinner />}
                                    Masuk ke Dashboard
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
                                            text="Masuk dengan Google"
                                            href={googleHref}
                                            className="h-11 border-[#D8CFC0] bg-[#FBF8F3] text-[#181411] hover:bg-[#F3ECE0] dark:border-[#3D342C] dark:bg-[#171310] dark:text-[#FBF8F3] dark:hover:bg-[#2A231E]"
                                        />
                                    </>
                                )}

                                <p className="pt-1 text-center text-sm text-[#5C5248] dark:text-[#B5AAA0]">
                                    Belum punya akun toko?{' '}
                                    <TextLink
                                        href={registerHref}
                                        tabIndex={6}
                                        className="font-semibold text-[#9A3412] decoration-[#9A3412]/40 hover:text-[#7C2D12] dark:text-[#FB923C]"
                                    >
                                        Daftar gratis sekarang
                                    </TextLink>
                                </p>
                            </>
                        )}
                    </Form>
                </div>
            </AuthCounterShell>
        </>
    );
}

Login.layout = null;
