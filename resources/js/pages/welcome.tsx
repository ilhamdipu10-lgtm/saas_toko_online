import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Check,
    ChevronDown,
    ExternalLink,
    Globe,
    Menu,
    Moon,
    Store,
    Sun,
    X,
} from 'lucide-react';
import { useState } from 'react';
import { HeroInteractivePreview } from '@/components/landing/hero-interactive-preview';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/hooks/use-appearance';
import { formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';
import { dashboard, login, register } from '@/routes';
import { create as createStore } from '@/routes/stores';
import { PLAN_LABELS, type ManagedStore } from '@/types/store';

type FeaturedStore = Pick<
    ManagedStore,
    'name' | 'description' | 'plan' | 'url'
>;

const comparisonRows = [
    {
        topic: 'Potongan biaya transaksi',
        oldWay: 'Komisi platform & biaya layanan terus memotong margin per pesanan',
        tokokuWay: '0% komisi penjualan — 100% omzet masuk ke tokomu',
    },
    {
        topic: 'Alamat & identitas toko',
        oldWay: 'Pembeli membandingkan harga toko sebelah dalam satu etalase bersama',
        tokokuWay:
            'Subdomain unik, tema warna, dan etalase eksklusif milik bisnismu',
    },
    {
        topic: 'Pencatatan order & stok',
        oldWay: 'Rekap chat menumpuk, alamat terlewat, dan stok sering tidak sinkron',
        tokokuWay:
            'Keranjang, checkout COD/Transfer, status order & stok tercatat rapi',
    },
    {
        topic: 'Kesiapan infrastruktur',
        oldWay: 'Buat website sendiri mahal dan butuh urus server serta maintenance',
        tokokuWay: 'Database terpisah otomatis siap pakai dalam hitungan detik',
    },
];

const capabilities = [
    {
        tag: 'Identitas Toko',
        title: 'Alamat subdomain sendiri yang mudah diingat',
        description:
            'Pasang link tokomu di bio Instagram, TikTok, dan Google Maps agar pelanggan mengenal bisnismu sebagai merek mandiri.',
    },
    {
        tag: 'Margin Penuh',
        title: 'Tanpa komisi untuk setiap produk terjual',
        description:
            'Harga tetap kompetitif tanpa perlu menaikkan harga jual demi menutup potongan komisi marketplace.',
    },
    {
        tag: 'Checkout Akrab',
        title: 'Checkout web rapi terhubung langsung ke WhatsApp',
        description:
            'Pelanggan mengisi nama, nomor WhatsApp, alamat, dan metode bayar (COD atau Transfer), lalu konfirmasi ke nomor resmi tokomu.',
    },
    {
        tag: 'Katalog Aktif',
        title: 'Kelola produk, kategori, stok, dan harga coret promo',
        description:
            'Setiap toko baru sudah diisi contoh produk awal agar tidak mulai dari layar kosong, siap diedit kapan saja.',
    },
    {
        tag: 'Tampilan Khas',
        title: 'Warna tema, tagline, dan deskripsi sesuai merek',
        description:
            'Atur warna utama etalase dari panel admin agar toko sembako, kedai kopi, maupun brand fesyen tampil dengan karakter sendiri.',
    },
    {
        tag: 'Keamanan Data',
        title: 'Database terisolasi untuk setiap toko',
        description:
            'Data katalog, transaksi, dan pelanggan tiap toko tersimpan terpisah secara otomatis sehingga tidak pernah tercampur dengan toko lain.',
    },
];

const workflowSteps = [
    {
        duration: '~30 detik',
        title: 'Daftar & pilih subdomain',
        description:
            'Masukkan nama toko, subdomain yang diinginkan, dan paket. Database khusus untuk tokomu langsung dibuatkan otomatis.',
    },
    {
        duration: '~2 menit',
        title: 'Sesuaikan produk & warna',
        description:
            'Ubah contoh produk bawaan dengan foto, harga, dan stok milikmu, lalu masukkan nomor WhatsApp toko dan warna tema.',
    },
    {
        duration: 'Siap Jualan',
        title: 'Bagikan link & terima order',
        description:
            'Sebarkan alamat etalase ke pelanggan. Setiap pesanan masuk ke dashboard dengan status Baru, Diproses, Selesai, atau Batal.',
    },
];

const merchantSegments = [
    {
        segment: 'Kuliner & Kedai Kopi',
        title: 'Order harian & pre-order tanpa format chat berulang',
        description:
            'Pelanggan memilih menu, jumlah, dan metode pengiriman sendiri, sementara dapur memantau tiket masuk secara tertib.',
        fit: 'Kedai kopi, roti rumahan, katering, frozen food',
    },
    {
        segment: 'Fesyen & Brand Lokal',
        title: 'Etalase bersih tanpa gangguan iklan kompetitor',
        description:
            'Tampilkan koleksi, harga coret promo, dan warna khas merek dalam halaman yang fokus pada produkmu.',
        fit: 'Pakaian kasual, hijab, tas, aksesori lokal',
    },
    {
        segment: 'Sembako & Ritel Harian',
        title: 'Belanja ulang cepat dengan opsi COD atau Transfer',
        description:
            'Kategori bahan pokok dan kebutuhan rumah tangga tersusun rapi sehingga pelanggan sekitar bisa pesan ulang dari HP.',
        fit: 'Toko kelontong modern, minimarket, grosir',
    },
];

const plans = [
    {
        id: 'starter',
        name: 'Starter',
        price: 0,
        period: 'gratis selamanya',
        description: 'Untuk memulai website toko pertamamu tanpa biaya.',
        features: [
            '1 toko dengan subdomain sendiri',
            'Etalase + keranjang + checkout COD/Transfer',
            'Kelola produk, kategori, dan status pesanan',
            'Tombol & konfirmasi WhatsApp toko',
            '0% potongan komisi penjualan',
        ],
        featured: false,
        cta: 'Mulai Gratis Sekarang',
    },
    {
        id: 'pro',
        name: 'Pro',
        price: 49000,
        period: 'per bulan',
        description: 'Untuk toko aktif yang ingin mendorong konversi promo.',
        features: [
            'Semua fitur paket Starter',
            'Badge promo & harga coret pemikat pembeli',
            'Kustomisasi warna & branding toko penuh',
            'Prioritas dukungan teknis tim Tokoku',
            '0% potongan komisi penjualan',
        ],
        featured: true,
        cta: 'Pilih Paket Pro',
    },
    {
        id: 'business',
        name: 'Business',
        price: 149000,
        period: 'per bulan',
        description: 'Untuk merek yang berkembang dan bervolume tinggi.',
        features: [
            'Semua fitur paket Pro',
            'Kesiapan kelola multi-toko / cabang',
            'Pendampingan setup katalog prioritas',
            'Kesiapan integrasi alur bisnis lanjutan',
            '0% potongan komisi penjualan',
        ],
        featured: false,
        cta: 'Pilih Paket Business',
    },
];

const faqs = [
    {
        question: 'Apakah benar 0% potongan komisi untuk setiap transaksi?',
        answer: 'Benar. Tokoku tidak memotong persentase dari penjualanmu. Seluruh pembayaran pelanggan melalui transfer bank maupun COD langsung masuk ke tokomu.',
    },
    {
        question: 'Apakah data toko saya terpisah dari toko lain?',
        answer: 'Ya. Setiap toko mendapatkan database sendiri yang dibuat otomatis saat toko dibuat. Data produk, riwayat order, dan pelanggan satu toko tidak pernah tercampur dengan toko lain.',
    },
    {
        question: 'Berapa lama waktu sampai etalase siap dibagikan?',
        answer: 'Kurang dari satu menit. Setelah mengisi nama toko dan subdomain, database dan etalase langsung aktif lengkap dengan contoh produk yang siap disesuaikan.',
    },
    {
        question: 'Bagaimana pembeli melakukan transaksi dan konfirmasi?',
        answer: 'Pembeli membuka link subdomain tokomu, menambahkan produk ke keranjang, mengisi alamat serta memilih COD atau transfer, lalu konfirmasi langsung ke nomor WhatsApp tokomu.',
    },
    {
        question: 'Apakah perlu keahlian coding atau sewa hosting terpisah?',
        answer: 'Tidak. Infrastruktur server, database terisolasi, keamanan, dan tampilan responsif di HP maupun desktop sudah langsung tersedia.',
    },
];

export default function Welcome() {
    const page = usePage();
    const auth = page.props.auth as { user: unknown } | undefined;
    const stats = page.props.stats as { stores: number } | undefined;
    const featuredStores =
        (page.props.featuredStores as FeaturedStore[] | undefined) ?? [];
    const demoStoreUrl = page.props.demoStoreUrl as string | null | undefined;
    const isLoggedIn = Boolean(auth?.user);

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [subdomainInput, setSubdomainInput] = useState('');
    const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    const hasTypedSubdomain = subdomainInput.trim().length > 0;
    const sanitizedSubdomain =
        subdomainInput
            .toLowerCase()
            .replace(/[^a-z0-9-]/g, '')
            .replace(/^-+|-+$/g, '') || 'kopisenja';

    const buildStoreHref = (planId?: string) => {
        const query: Record<string, string> = {};
        if (hasTypedSubdomain) {
            query.subdomain = sanitizedSubdomain;
        }
        if (planId) {
            query.plan = planId;
        }
        const opts = Object.keys(query).length > 0 ? { query } : undefined;

        return isLoggedIn
            ? createStore('saas-toko-online.test', opts)
            : register(opts);
    };

    const createStoreHref = buildStoreHref();

    const renderThemeToggle = (compact = false) => (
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
                {!compact && <span className="hidden lg:inline">Light</span>}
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
                {!compact && <span className="hidden lg:inline">Dark</span>}
            </button>
        </div>
    );

    return (
        <>
            <Head title="Tokoku — Papan Jualan Online 0% Komisi untuk UMKM" />

            <div className="min-h-screen bg-[#FBF8F3] font-body text-[#181411] antialiased selection:bg-[#9A3412] selection:text-white dark:bg-[#120F0D] dark:text-[#F5EFE6] dark:selection:bg-[#EA580C]">
                {/* Header Rail */}
                <header className="sticky top-0 z-40 border-b border-[#E5DDD0] bg-[#FBF8F3]/95 backdrop-blur-sm dark:border-[#2E2722] dark:bg-[#120F0D]/95">
                    <div className="mx-auto flex h-[68px] w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
                        <Link href="/" className="flex items-center gap-2.5">
                            <span className="flex size-9 items-center justify-center rounded-lg bg-[#9A3412] font-display text-base font-extrabold text-[#FBF8F3] dark:bg-[#C2410C]">
                                <Store className="size-4.5" />
                            </span>
                            <span className="font-display text-xl font-extrabold tracking-tight text-[#181411] dark:text-[#FBF8F3]">
                                Tokoku
                            </span>
                        </Link>

                        <nav
                            className="hidden items-center gap-7 text-sm font-medium text-[#5C5248] md:flex dark:text-[#B5AAA0]"
                            aria-label="Navigasi utama"
                        >
                            <a
                                href="#keunggulan"
                                className="transition-colors hover:text-[#181411] dark:hover:text-[#FBF8F3]"
                            >
                                Keunggulan
                            </a>
                            <a
                                href="#kemampuan"
                                className="transition-colors hover:text-[#181411] dark:hover:text-[#FBF8F3]"
                            >
                                Kemampuan
                            </a>
                            <a
                                href="#cara-kerja"
                                className="transition-colors hover:text-[#181411] dark:hover:text-[#FBF8F3]"
                            >
                                Cara Kerja
                            </a>
                            <a
                                href="#toko-demo"
                                className="transition-colors hover:text-[#181411] dark:hover:text-[#FBF8F3]"
                            >
                                Toko Demo
                            </a>
                            <a
                                href="#harga"
                                className="transition-colors hover:text-[#181411] dark:hover:text-[#FBF8F3]"
                            >
                                Harga
                            </a>
                            <a
                                href="#faq"
                                className="transition-colors hover:text-[#181411] dark:hover:text-[#FBF8F3]"
                            >
                                FAQ
                            </a>
                        </nav>

                        <div className="hidden items-center gap-2.5 md:flex">
                            {renderThemeToggle()}
                            {isLoggedIn ? (
                                <Button
                                    className="bg-[#181411] text-[#FBF8F3] hover:bg-[#2C2520] dark:bg-[#FBF8F3] dark:text-[#181411] dark:hover:bg-[#EAE3D9]"
                                    asChild
                                >
                                    <Link
                                        href={dashboard(
                                            'saas-toko-online.test',
                                        )}
                                    >
                                        Ke Dashboard
                                        <ArrowRight className="size-4" />
                                    </Link>
                                </Button>
                            ) : (
                                <>
                                    <Button
                                        variant="ghost"
                                        className="text-[#4E453D] hover:bg-[#F3ECE0] hover:text-[#181411] dark:text-[#C9BEB4] dark:hover:bg-[#221D19] dark:hover:text-[#FBF8F3]"
                                        asChild
                                    >
                                        <Link href={login()}>Masuk</Link>
                                    </Button>
                                    <Button
                                        className="bg-[#181411] text-[#FBF8F3] hover:bg-[#2C2520] dark:bg-[#FBF8F3] dark:text-[#181411] dark:hover:bg-[#EAE3D9]"
                                        asChild
                                    >
                                        <Link href={register()}>
                                            Buat Toko Gratis
                                            <ArrowRight className="size-4" />
                                        </Link>
                                    </Button>
                                </>
                            )}
                        </div>

                        <div className="flex items-center gap-2 md:hidden">
                            {renderThemeToggle(true)}
                            <button
                                type="button"
                                onClick={() =>
                                    setMobileMenuOpen((open) => !open)
                                }
                                className="inline-flex size-10 items-center justify-center rounded-lg border border-[#D8CFC0] text-[#181411] hover:bg-[#F3ECE0] dark:border-[#362E27] dark:text-[#FBF8F3] dark:hover:bg-[#221D19]"
                                aria-label={
                                    mobileMenuOpen ? 'Tutup menu' : 'Buka menu'
                                }
                                aria-expanded={mobileMenuOpen}
                            >
                                {mobileMenuOpen ? (
                                    <X className="size-5" />
                                ) : (
                                    <Menu className="size-5" />
                                )}
                            </button>
                        </div>
                    </div>

                    {mobileMenuOpen && (
                        <div className="border-t border-[#E5DDD0] bg-[#FBF8F3] px-4 py-4 md:hidden dark:border-[#2E2722] dark:bg-[#120F0D]">
                            <nav className="flex flex-col gap-2 text-sm font-medium text-[#4E453D] dark:text-[#C9BEB4]">
                                {[
                                    ['#keunggulan', 'Keunggulan'],
                                    ['#kemampuan', 'Kemampuan'],
                                    ['#cara-kerja', 'Cara Kerja'],
                                    ['#toko-demo', 'Toko Demo'],
                                    ['#harga', 'Harga'],
                                    ['#faq', 'FAQ'],
                                ].map(([href, label]) => (
                                    <a
                                        key={href}
                                        href={href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-lg px-2 py-2 hover:bg-[#F3ECE0] dark:hover:bg-[#1E1915]"
                                    >
                                        {label}
                                    </a>
                                ))}
                            </nav>
                            <div className="mt-4 flex flex-col gap-2 border-t border-[#E5DDD0] pt-4 dark:border-[#2E2722]">
                                {isLoggedIn ? (
                                    <Button
                                        className="w-full bg-[#181411] text-[#FBF8F3] dark:bg-[#FBF8F3] dark:text-[#181411]"
                                        asChild
                                    >
                                        <Link
                                            href={dashboard(
                                                'saas-toko-online.test',
                                            )}
                                        >
                                            Ke Dashboard
                                        </Link>
                                    </Button>
                                ) : (
                                    <>
                                        <Button
                                            variant="outline"
                                            className="w-full border-[#D8CFC0] dark:border-[#362E27]"
                                            asChild
                                        >
                                            <Link href={login()}>Masuk</Link>
                                        </Button>
                                        <Button
                                            className="w-full bg-[#181411] text-[#FBF8F3] dark:bg-[#FBF8F3] dark:text-[#181411]"
                                            asChild
                                        >
                                            <Link href={register()}>
                                                Buat Toko Gratis
                                            </Link>
                                        </Button>
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </header>

                <main>
                    {/* Hero Counter Board: Two-pane split matching assigned.html */}
                    <section className="border-b border-[#E5DDD0] dark:border-[#2E2722]">
                        <div className="mx-auto grid w-full max-w-7xl lg:grid-cols-[1.06fr_0.94fr]">
                            {/* Left Menu Thesis & Subdomain Claim */}
                            <div className="flex flex-col justify-between px-4 py-10 sm:px-6 lg:border-r lg:border-[#E5DDD0] lg:px-10 lg:py-14 dark:lg:border-[#2E2722]">
                                <div>
                                    <h1 className="font-display text-4xl leading-[1.03] font-extrabold tracking-[-0.035em] text-balance text-[#181411] sm:text-5xl lg:text-[3.75rem] dark:text-[#FBF8F3]">
                                        Papan jualanmu sendiri —{' '}
                                        <span className="text-[#9A3412] dark:text-[#FB923C]">
                                            0% komisi
                                        </span>
                                        , siap dalam 60 detik.
                                    </h1>

                                    <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[#4E453D] sm:text-lg dark:text-[#C9BEB4]">
                                        Dari kedai kopi, kue rumahan, hingga
                                        toko sembako. Miliki subdomain unik,
                                        database terisolasi, dan checkout
                                        langsung ke WhatsApp.
                                    </p>

                                    {/* Interactive Subdomain Claim Bar */}
                                    <div className="mt-8 max-w-xl rounded-xl border-[1.5px] border-[#181411] bg-white p-2 shadow-[0_12px_28px_-18px_rgba(24,20,17,0.22)] dark:border-[#D8CFC0] dark:bg-[#191512]">
                                        <label
                                            htmlFor="subdomain-preview"
                                            className="sr-only"
                                        >
                                            Coba ketik nama subdomain tokomu
                                        </label>
                                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                            <div className="flex min-w-0 flex-1 items-center rounded-lg px-3 py-2">
                                                <Globe className="mr-2 size-4 shrink-0 text-[#7C7166] dark:text-[#A3988D]" />
                                                <input
                                                    id="subdomain-preview"
                                                    type="text"
                                                    value={subdomainInput}
                                                    onChange={(e) =>
                                                        setSubdomainInput(
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="kopisenja"
                                                    className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-[#181411] outline-none placeholder:font-normal placeholder:text-[#8B7F73] dark:text-[#FBF8F3] dark:placeholder:text-[#7C7166]"
                                                />
                                                <span className="shrink-0 text-xs text-[#7C7166] dark:text-[#A3988D]">
                                                    .saas-toko-online.test
                                                </span>
                                            </div>
                                            <Button
                                                size="lg"
                                                className="shrink-0 rounded-lg bg-[#9A3412] px-5 font-semibold text-[#FBF8F3] hover:bg-[#7C2D12] dark:bg-[#C2410C] dark:hover:bg-[#9A3412]"
                                                asChild
                                            >
                                                <Link
                                                    href={createStoreHref}
                                                    data-primary-cta="true"
                                                >
                                                    Klaim Toko
                                                    <ArrowRight className="size-4" />
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#5C5248] dark:text-[#B5AAA0]">
                                        <span>
                                            Pratinjau:{' '}
                                            <strong className="font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                                                http://{sanitizedSubdomain}
                                                .saas-toko-online.test
                                            </strong>
                                        </span>
                                        {demoStoreUrl && (
                                            <a
                                                href={demoStoreUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 font-semibold text-[#181411] underline decoration-[#9A3412]/50 underline-offset-4 hover:text-[#9A3412] dark:text-[#FBF8F3] dark:hover:text-[#FB923C]"
                                            >
                                                Lihat Toko Demo
                                                <ExternalLink className="size-3.5" />
                                            </a>
                                        )}
                                    </div>
                                </div>

                                {/* Bottom Ledger Strip */}
                                <div className="mt-10 grid grid-cols-3 gap-4 border-t border-dashed border-[#D8CFC0] pt-6 dark:border-[#362E27]">
                                    <div className="tabular-nums">
                                        <p className="font-display text-2xl font-bold text-[#181411] sm:text-3xl dark:text-[#FBF8F3]">
                                            0%
                                        </p>
                                        <p className="mt-1 text-xs text-[#6B5F53] sm:text-sm dark:text-[#A3988D]">
                                            Potongan transaksi
                                        </p>
                                    </div>
                                    <div className="tabular-nums">
                                        <p className="font-display text-2xl font-bold text-[#181411] sm:text-3xl dark:text-[#FBF8F3]">
                                            Rp0
                                        </p>
                                        <p className="mt-1 text-xs text-[#6B5F53] sm:text-sm dark:text-[#A3988D]">
                                            Starter gratis selamanya
                                        </p>
                                    </div>
                                    <div className="tabular-nums">
                                        <p className="font-display text-2xl font-bold text-[#181411] sm:text-3xl dark:text-[#FBF8F3]">
                                            {stats?.stores ?? 0} Toko
                                        </p>
                                        <p className="mt-1 text-xs text-[#6B5F53] sm:text-sm dark:text-[#A3988D]">
                                            Aktif di platform
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Right Counter Tray with Interactive Ticket */}
                            <div className="flex flex-col justify-center bg-[#F4EDE2] px-4 py-10 sm:px-6 lg:px-10 lg:py-14 dark:bg-[#1A1613]">
                                <HeroInteractivePreview
                                    liveSubdomain={sanitizedSubdomain}
                                    hasTypedSubdomain={
                                        subdomainInput.trim().length > 0
                                    }
                                />
                            </div>
                        </div>
                    </section>

                    {/* Band 2: Comparison Ledger (Cara Lama vs Tokoku) */}
                    <section
                        id="keunggulan"
                        className="scroll-mt-20 border-b border-[#E5DDD0] bg-white py-16 lg:py-24 dark:border-[#2E2722] dark:bg-[#161210]"
                    >
                        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">
                            <div className="max-w-2xl">
                                <h2 className="font-display text-3xl font-bold tracking-tight text-[#181411] sm:text-4xl dark:text-[#FBF8F3]">
                                    Simpan seluruh margin penjualan di tokomu
                                    sendiri
                                </h2>
                                <p className="mt-3 text-base leading-relaxed text-[#5C5248] dark:text-[#B5AAA0]">
                                    Media sosial dan marketplace cocok untuk
                                    menjaring pembeli baru. Namun papan jualan
                                    sendiri membuat pelanggan setia kembali
                                    langsung tanpa potongan komisi.
                                </p>
                            </div>

                            <div className="mt-10 overflow-hidden rounded-xl border border-[#D8CFC0] bg-[#FBF8F3] dark:border-[#362E27] dark:bg-[#120F0D]">
                                <div className="hidden grid-cols-[0.85fr_1fr_1fr] border-b border-[#D8CFC0] bg-[#F4EDE2] px-6 py-3.5 text-xs font-semibold tracking-wider text-[#5C5248] uppercase md:grid dark:border-[#362E27] dark:bg-[#1E1915] dark:text-[#B5AAA0]">
                                    <span>Aspek Usaha</span>
                                    <span>Chat Manual &amp; Marketplace</span>
                                    <span className="text-[#0F766E] dark:text-[#2DD4BF]">
                                        Dengan Tokoku
                                    </span>
                                </div>
                                <div className="divide-y divide-dashed divide-[#D8CFC0] dark:divide-[#362E27]">
                                    {comparisonRows.map((row) => (
                                        <div
                                            key={row.topic}
                                            className="grid gap-3 px-5 py-5 md:grid-cols-[0.85fr_1fr_1fr] md:gap-6 md:px-6"
                                        >
                                            <div className="font-display text-base font-bold text-[#181411] dark:text-[#FBF8F3]">
                                                {row.topic}
                                            </div>
                                            <div className="text-sm leading-relaxed text-[#6B5F53] dark:text-[#A3988D]">
                                                <span className="mr-1.5 font-semibold text-[#9A3412] md:hidden dark:text-[#FB923C]">
                                                    Cara lama:
                                                </span>
                                                {row.oldWay}
                                            </div>
                                            <div className="flex items-start gap-2 text-sm leading-relaxed font-medium text-[#181411] dark:text-[#F5EFE6]">
                                                <Check className="mt-0.5 size-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" />
                                                <span>{row.tokokuWay}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Band 3: Ruled Menu Specification Board (Features) */}
                    <section
                        id="kemampuan"
                        className="scroll-mt-20 border-b border-[#E5DDD0] py-16 lg:py-24 dark:border-[#2E2722]"
                    >
                        <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-10">
                            <div className="lg:sticky lg:top-24 lg:self-start">
                                <h2 className="font-display text-3xl font-bold tracking-tight text-[#181411] sm:text-4xl dark:text-[#FBF8F3]">
                                    Semua kelengkapan toko tanpa kerumitan
                                    teknis
                                </h2>
                                <p className="mt-4 max-w-md leading-relaxed text-[#5C5248] dark:text-[#B5AAA0]">
                                    Dibangun untuk pemilik usaha yang ingin
                                    fokus melayani pembeli: cepat diakses dari
                                    HP, akrab dengan WhatsApp, dan tertata rapi
                                    di dashboard.
                                </p>
                                <div className="mt-7">
                                    <Button
                                        size="lg"
                                        className="bg-[#9A3412] text-[#FBF8F3] hover:bg-[#7C2D12] dark:bg-[#C2410C] dark:hover:bg-[#9A3412]"
                                        asChild
                                    >
                                        <Link href={createStoreHref}>
                                            Coba Buat Toko Gratis
                                            <ArrowRight className="size-4" />
                                        </Link>
                                    </Button>
                                </div>
                            </div>

                            <div className="divide-y divide-dashed divide-[#D8CFC0] border-y border-[#D8CFC0] dark:divide-[#362E27] dark:border-[#362E27]">
                                {capabilities.map((item) => (
                                    <article
                                        key={item.title}
                                        className="grid gap-3 py-6 sm:grid-cols-[150px_1fr] sm:gap-6"
                                    >
                                        <div className="pt-0.5 text-xs font-semibold tracking-wider text-[#9A3412] uppercase dark:text-[#FB923C]">
                                            {item.tag}
                                        </div>
                                        <div>
                                            <h3 className="font-display text-lg font-bold text-[#181411] dark:text-[#FBF8F3]">
                                                {item.title}
                                            </h3>
                                            <p className="mt-1.5 text-sm leading-relaxed text-[#5C5248] dark:text-[#B5AAA0]">
                                                {item.description}
                                            </p>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Band 4: How It Works (3-column horizontal counter rail) */}
                    <section
                        id="cara-kerja"
                        className="scroll-mt-20 border-b border-[#E5DDD0] bg-[#F4EDE2] py-16 lg:py-20 dark:border-[#2E2722] dark:bg-[#1A1613]"
                    >
                        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">
                            <div className="max-w-2xl">
                                <h2 className="font-display text-3xl font-bold tracking-tight text-[#181411] sm:text-4xl dark:text-[#FBF8F3]">
                                    Dari daftar sampai pesanan pertama masuk
                                </h2>
                                <p className="mt-2.5 text-[#5C5248] dark:text-[#B5AAA0]">
                                    Tanpa instalasi atau sewa hosting terpisah.
                                    Semua langsung berjalan dari browser.
                                </p>
                            </div>

                            <div className="mt-10 grid divide-y divide-[#D8CFC0] rounded-xl border border-[#D8CFC0] bg-[#FBF8F3] md:grid-cols-3 md:divide-x md:divide-y-0 dark:divide-[#362E27] dark:border-[#362E27] dark:bg-[#120F0D]">
                                {workflowSteps.map((step) => (
                                    <article key={step.title} className="p-7">
                                        <span className="inline-block rounded-full border border-[#D8CFC0] bg-[#F4EDE2] px-2.5 py-0.5 text-xs font-semibold text-[#9A3412] dark:border-[#362E27] dark:bg-[#1E1915] dark:text-[#FB923C]">
                                            {step.duration}
                                        </span>
                                        <h3 className="mt-4 font-display text-xl font-bold text-[#181411] dark:text-[#FBF8F3]">
                                            {step.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-[#5C5248] dark:text-[#B5AAA0]">
                                            {step.description}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Band 5: Live Featured Stores */}
                    <section
                        id="toko-demo"
                        className="scroll-mt-20 border-b border-[#E5DDD0] bg-white py-16 lg:py-24 dark:border-[#2E2722] dark:bg-[#161210]"
                    >
                        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">
                            <div className="flex flex-wrap items-end justify-between gap-4">
                                <div>
                                    <h2 className="font-display text-3xl font-bold tracking-tight text-[#181411] sm:text-4xl dark:text-[#FBF8F3]">
                                        Etalase nyata yang sudah aktif
                                    </h2>
                                    <p className="mt-2 max-w-2xl text-[#5C5248] dark:text-[#B5AAA0]">
                                        Buka etalase di bawah untuk menguji
                                        langsung kecepatannya — tiap toko
                                        memiliki subdomain dan database sendiri.
                                    </p>
                                </div>
                                <Button
                                    variant="outline"
                                    className="border-[#181411] text-[#181411] hover:bg-[#181411] hover:text-[#FBF8F3] dark:border-[#D8CFC0] dark:text-[#FBF8F3] dark:hover:bg-[#FBF8F3] dark:hover:text-[#181411]"
                                    asChild
                                >
                                    <Link href={createStoreHref}>
                                        Buat Toko Pertamamu
                                        <ArrowRight className="size-4" />
                                    </Link>
                                </Button>
                            </div>

                            {featuredStores.length > 0 ? (
                                <div className="mt-10 grid gap-6 md:grid-cols-3">
                                    {featuredStores.map((store) => (
                                        <a
                                            key={store.url}
                                            href={store.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="group flex flex-col justify-between rounded-xl border border-[#D8CFC0] bg-[#FBF8F3] p-6 transition-all hover:-translate-y-0.5 hover:border-[#181411] hover:shadow-[0_16px_32px_-20px_rgba(24,20,17,0.22)] dark:border-[#362E27] dark:bg-[#120F0D] dark:hover:border-[#FB923C]"
                                        >
                                            <div>
                                                <div className="flex items-start justify-between gap-3">
                                                    <span className="flex size-10 items-center justify-center rounded-lg bg-[#0F766E] text-white transition-colors group-hover:bg-[#9A3412]">
                                                        <Store className="size-5" />
                                                    </span>
                                                    <span className="rounded-full border border-[#D8CFC0] bg-white px-2.5 py-0.5 text-xs font-semibold text-[#4E453D] dark:border-[#362E27] dark:bg-[#1E1915] dark:text-[#C9BEB4]">
                                                        {PLAN_LABELS[
                                                            store.plan
                                                        ] ?? store.plan}
                                                    </span>
                                                </div>
                                                <h3 className="mt-5 font-display text-lg font-bold text-[#181411] group-hover:text-[#9A3412] dark:text-[#FBF8F3] dark:group-hover:text-[#FB923C]">
                                                    {store.name}
                                                </h3>
                                                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#5C5248] dark:text-[#B5AAA0]">
                                                    {store.description ??
                                                        'Toko online aktif di platform Tokoku.'}
                                                </p>
                                            </div>
                                            <div className="mt-5 flex items-center justify-between border-t border-dashed border-[#D8CFC0] pt-4 text-sm font-semibold text-[#0F766E] dark:border-[#362E27] dark:text-[#2DD4BF]">
                                                <span>Buka etalase toko</span>
                                                <ExternalLink className="size-4 transition-transform group-hover:translate-x-0.5" />
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            ) : (
                                <div className="mt-10 flex flex-col items-center rounded-xl border border-dashed border-[#C7BCAE] bg-[#FBF8F3] px-6 py-12 text-center dark:border-[#362E27] dark:bg-[#120F0D]">
                                    <Store className="size-8 text-[#7C7166]" />
                                    <p className="mt-3 font-display text-lg font-bold text-[#181411] dark:text-[#FBF8F3]">
                                        Jadilah toko pertama yang tampil di
                                        etalase unggulan
                                    </p>
                                    <p className="mt-1 text-sm text-[#5C5248] dark:text-[#B5AAA0]">
                                        Buat toko pertamamu gratis dalam 60
                                        detik.
                                    </p>
                                    <Button
                                        className="mt-5 bg-[#9A3412] text-white hover:bg-[#7C2D12]"
                                        asChild
                                    >
                                        <Link href={createStoreHref}>
                                            Buat Toko Gratis
                                        </Link>
                                    </Button>
                                </div>
                            )}

                            {/* Merchant Segments Strip */}
                            <div className="mt-14 grid divide-y divide-dashed divide-[#D8CFC0] border-t border-dashed border-[#D8CFC0] pt-10 md:grid-cols-3 md:divide-x md:divide-y-0 dark:divide-[#362E27] dark:border-[#362E27]">
                                {merchantSegments.map((item) => (
                                    <article
                                        key={item.segment}
                                        className="py-5 md:px-6 md:py-0 md:first:pl-0 md:last:pr-0"
                                    >
                                        <p className="text-xs font-semibold tracking-wider text-[#0F766E] uppercase dark:text-[#2DD4BF]">
                                            {item.segment}
                                        </p>
                                        <h3 className="mt-2 font-display text-lg font-bold text-[#181411] dark:text-[#FBF8F3]">
                                            {item.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-[#5C5248] dark:text-[#B5AAA0]">
                                            {item.description}
                                        </p>
                                        <p className="mt-3 text-xs font-medium text-[#7C7166] dark:text-[#9A8F84]">
                                            {item.fit}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Band 6: Pricing */}
                    <section
                        id="harga"
                        className="scroll-mt-20 border-b border-[#E5DDD0] py-16 lg:py-24 dark:border-[#2E2722]"
                    >
                        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">
                            <div className="max-w-2xl">
                                <h2 className="font-display text-3xl font-bold tracking-tight text-[#181411] sm:text-4xl dark:text-[#FBF8F3]">
                                    Harga jelas, mulai dari gratis selamanya
                                </h2>
                                <p className="mt-3 text-[#5C5248] dark:text-[#B5AAA0]">
                                    Semua paket bebas potongan komisi transaksi.
                                    Naikkan paket hanya saat tokomu berkembang.
                                </p>
                            </div>

                            <div className="mt-10 grid items-stretch gap-6 md:grid-cols-3">
                                {plans.map((plan) => (
                                    <article
                                        key={plan.id}
                                        className={cn(
                                            'flex flex-col rounded-xl border p-7 transition-shadow',
                                            plan.featured
                                                ? 'border-2 border-[#0F766E] bg-white shadow-[0_24px_48px_-24px_rgba(15,118,110,0.22)] dark:border-[#14B8A6] dark:bg-[#1A1613]'
                                                : 'border-[#D8CFC0] bg-white dark:border-[#362E27] dark:bg-[#161210]',
                                        )}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <h3 className="font-display text-xl font-bold text-[#181411] dark:text-[#FBF8F3]">
                                                {plan.name}
                                            </h3>
                                            {plan.featured && (
                                                <span className="rounded-full bg-[#0F766E] px-2.5 py-0.5 text-xs font-semibold text-white dark:bg-[#14B8A6] dark:text-[#042F2E]">
                                                    Paling Populer
                                                </span>
                                            )}
                                        </div>
                                        <p className="mt-1.5 text-sm text-[#5C5248] dark:text-[#B5AAA0]">
                                            {plan.description}
                                        </p>

                                        <div className="mt-6 border-b border-dashed border-[#D8CFC0] pb-6 tabular-nums dark:border-[#362E27]">
                                            <span className="font-display text-4xl font-extrabold tracking-tight text-[#181411] dark:text-[#FBF8F3]">
                                                {plan.price === 0
                                                    ? 'Rp0'
                                                    : formatRupiah(plan.price)}
                                            </span>
                                            <span className="ml-1.5 text-sm text-[#6B5F53] dark:text-[#A3988D]">
                                                / {plan.period}
                                            </span>
                                        </div>

                                        <ul className="mt-6 flex-1 space-y-3 text-sm text-[#4E453D] dark:text-[#D5CCC2]">
                                            {plan.features.map((feature) => (
                                                <li
                                                    key={feature}
                                                    className="flex items-start gap-2.5"
                                                >
                                                    <Check className="mt-0.5 size-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" />
                                                    <span>{feature}</span>
                                                </li>
                                            ))}
                                        </ul>

                                        <Button
                                            size="lg"
                                            className={cn(
                                                'mt-8 w-full',
                                                plan.featured
                                                    ? 'bg-[#0F766E] text-white hover:bg-[#0D625B] dark:bg-[#14B8A6] dark:text-[#042F2E] dark:hover:bg-[#2DD4BF]'
                                                    : 'border-[#181411] text-[#181411] hover:bg-[#181411] hover:text-[#FBF8F3] dark:border-[#D8CFC0] dark:text-[#FBF8F3] dark:hover:bg-[#FBF8F3] dark:hover:text-[#181411]',
                                            )}
                                            variant={
                                                plan.featured
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            asChild
                                        >
                                            <Link
                                                href={buildStoreHref(plan.id)}
                                            >
                                                {plan.cta}
                                            </Link>
                                        </Button>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Band 7: FAQ */}
                    <section id="faq" className="scroll-mt-20 py-16 lg:py-24">
                        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-10">
                            <div>
                                <h2 className="font-display text-3xl font-bold tracking-tight text-[#181411] sm:text-4xl dark:text-[#FBF8F3]">
                                    Pertanyaan yang sering diajukan
                                </h2>
                                <p className="mt-3 text-[#5C5248] dark:text-[#B5AAA0]">
                                    Jawaban singkat sebelum kamu membuka papan
                                    jualan onlinemu sendiri.
                                </p>
                            </div>

                            <div className="divide-y divide-[#D8CFC0] border-y border-[#D8CFC0] dark:divide-[#362E27] dark:border-[#362E27]">
                                {faqs.map((faq, index) => {
                                    const isOpen = openFaqIndex === index;
                                    return (
                                        <div key={faq.question}>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setOpenFaqIndex(
                                                        isOpen ? null : index,
                                                    )
                                                }
                                                className="flex w-full items-center justify-between gap-4 py-5 text-left font-semibold text-[#181411] transition-colors hover:text-[#9A3412] dark:text-[#FBF8F3] dark:hover:text-[#FB923C]"
                                                aria-expanded={isOpen}
                                            >
                                                <span className="font-display text-base sm:text-lg">
                                                    {faq.question}
                                                </span>
                                                <ChevronDown
                                                    className={cn(
                                                        'size-5 shrink-0 text-[#6B5F53] transition-transform duration-200 dark:text-[#A3988D]',
                                                        isOpen &&
                                                            'rotate-180 text-[#9A3412] dark:text-[#FB923C]',
                                                    )}
                                                />
                                            </button>
                                            {isOpen && (
                                                <p className="pb-5 text-sm leading-relaxed text-[#5C5248] dark:text-[#B5AAA0]">
                                                    {faq.answer}
                                                </p>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    {/* Closing Board CTA */}
                    <section className="px-4 pb-16 sm:px-6 lg:px-10 lg:pb-24">
                        <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-8 rounded-2xl bg-[#181411] px-6 py-12 text-[#FBF8F3] sm:px-10 lg:flex-row lg:items-center lg:py-16 dark:border dark:border-[#362E27] dark:bg-[#1E1915]">
                            <div className="max-w-2xl">
                                <h2 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
                                    Siap buka toko onlinemu sendiri dan simpan
                                    100% keuntungannya?
                                </h2>
                                <p className="mt-3 text-base text-[#D8CFC0]">
                                    Daftar gratis hari ini. Subdomain unik,
                                    katalog awal, dan database khusus tokomu
                                    langsung aktif dalam 60 detik.
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                <Button
                                    size="lg"
                                    className="bg-[#9A3412] font-semibold text-white hover:bg-[#C2410C]"
                                    asChild
                                >
                                    <Link href={createStoreHref}>
                                        Buat Toko Gratis Sekarang
                                        <ArrowRight className="size-4" />
                                    </Link>
                                </Button>
                                {demoStoreUrl && (
                                    <Button
                                        size="lg"
                                        variant="outline"
                                        className="border-[#5C5248] bg-transparent text-[#FBF8F3] hover:bg-[#2C2520] hover:text-white"
                                        asChild
                                    >
                                        <a
                                            href={demoStoreUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            Lihat Toko Demo
                                            <ExternalLink className="size-4" />
                                        </a>
                                    </Button>
                                )}
                            </div>
                        </div>
                    </section>
                </main>

                {/* Footer */}
                <footer className="border-t border-[#E5DDD0] bg-[#F4EDE2] dark:border-[#2E2722] dark:bg-[#161210]">
                    <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-10">
                        <div className="md:col-span-2">
                            <Link
                                href="/"
                                className="flex items-center gap-2.5"
                            >
                                <span className="flex size-8 items-center justify-center rounded-lg bg-[#9A3412] text-white">
                                    <Store className="size-4" />
                                </span>
                                <span className="font-display text-lg font-extrabold tracking-tight text-[#181411] dark:text-[#FBF8F3]">
                                    Tokoku
                                </span>
                            </Link>
                            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#5C5248] dark:text-[#B5AAA0]">
                                Platform toko online multi-tenant untuk UMKM
                                Indonesia. Setiap toko mendapat subdomain
                                sendiri, database terisolasi, dan checkout
                                terhubung WhatsApp tanpa potongan komisi.
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-semibold tracking-wider text-[#181411] uppercase dark:text-[#FBF8F3]">
                                Papan Navigasi
                            </p>
                            <ul className="mt-3 space-y-2 text-sm text-[#5C5248] dark:text-[#B5AAA0]">
                                <li>
                                    <a
                                        href="#keunggulan"
                                        className="hover:text-[#181411] dark:hover:text-[#FBF8F3]"
                                    >
                                        Keunggulan
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="#kemampuan"
                                        className="hover:text-[#181411] dark:hover:text-[#FBF8F3]"
                                    >
                                        Kemampuan
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="#toko-demo"
                                        className="hover:text-[#181411] dark:hover:text-[#FBF8F3]"
                                    >
                                        Toko Demo
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="#harga"
                                        className="hover:text-[#181411] dark:hover:text-[#FBF8F3]"
                                    >
                                        Paket Harga
                                    </a>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <p className="text-xs font-semibold tracking-wider text-[#181411] uppercase dark:text-[#FBF8F3]">
                                Akun Pemilik
                            </p>
                            <ul className="mt-3 space-y-2 text-sm text-[#5C5248] dark:text-[#B5AAA0]">
                                {isLoggedIn ? (
                                    <>
                                        <li>
                                            <Link
                                                href={dashboard(
                                                    'saas-toko-online.test',
                                                )}
                                                className="hover:text-[#181411] dark:hover:text-[#FBF8F3]"
                                            >
                                                Dashboard Saya
                                            </Link>
                                        </li>
                                        <li>
                                            <Link
                                                href={createStore(
                                                    'saas-toko-online.test',
                                                )}
                                                className="hover:text-[#181411] dark:hover:text-[#FBF8F3]"
                                            >
                                                Buat Toko Baru
                                            </Link>
                                        </li>
                                    </>
                                ) : (
                                    <>
                                        <li>
                                            <Link
                                                href={login()}
                                                className="hover:text-[#181411] dark:hover:text-[#FBF8F3]"
                                            >
                                                Masuk Pemilik Toko
                                            </Link>
                                        </li>
                                        <li>
                                            <Link
                                                href={register()}
                                                className="hover:text-[#181411] dark:hover:text-[#FBF8F3]"
                                            >
                                                Daftar Gratis
                                            </Link>
                                        </li>
                                    </>
                                )}
                            </ul>
                        </div>
                    </div>

                    <div className="border-t border-[#E5DDD0] dark:border-[#2E2722]">
                        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-[#6B5F53] sm:px-6 lg:px-10 dark:text-[#A3988D]">
                            <span>
                                © {new Date().getFullYear()} Tokoku — Platform
                                Toko Online Multi-Tenant.
                            </span>
                            <span>
                                0% Komisi • Database Terisolasi • Laravel
                                Tenancy
                            </span>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
