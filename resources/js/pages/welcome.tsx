import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Check,
    CheckCircle2,
    ChevronDown,
    Coffee,
    Database,
    ExternalLink,
    Globe,
    Menu,
    MessagesSquare,
    Moon,
    Package,
    Palette,
    Percent,
    ShieldCheck,
    Shirt,
    ShoppingBag,
    Sparkles,
    Store,
    Sun,
    TrendingUp,
    X,
    XCircle,
    Zap,
} from 'lucide-react';
import { useState } from 'react';
import { HeroInteractivePreview } from '@/components/landing/hero-interactive-preview';
import { Badge } from '@/components/ui/badge';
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

const trustMetrics = [
    {
        value: '60 Detik',
        label: 'Setup Toko Instan',
        detail: 'Subdomain & database aktif otomatis',
    },
    {
        value: '0% Komisi',
        label: 'Potongan Penjualan',
        detail: '100% omzet masuk ke kantongmu',
    },
    {
        value: '100% Terisolasi',
        label: 'Database Khusus per Toko',
        detail: 'Data katalog & order tidak tercampur',
    },
    {
        value: 'Web + WA',
        label: 'Checkout Modern',
        detail: 'Ringkas untuk pembeli Indonesia',
    },
];

const painPoints = [
    'Biaya admin & komisi marketplace terus naik, menggerus margin usaha',
    'Pembeli mudah pindah ke toko sebelah karena perang harga dalam satu halaman',
    'Rekap pesanan lewat chat sering tenggelam, salah hitung stok & alamat',
    'Bikin website sendiri mahal, butuh developer, server, dan perawatan rutin',
];

const tokokuWins = [
    '0% potongan komisi penjualan — profit bersih sepenuhnya milik bisnismu',
    'Alamat website & etalase eksklusif dengan nama tokomu sendiri',
    'Keranjang, checkout, metode bayar, hingga status order tercatat rapi di dashboard',
    'Langsung jadi dalam hitungan detik dengan biaya mulai dari Rp0 selamanya',
];

const features = [
    {
        icon: Globe,
        title: 'Alamat Toko & Brand Sendiri',
        badge: 'Branding Kuat',
        description:
            'Setiap toko memperoleh subdomain unik yang siap dibagikan di bio Instagram, TikTok, dan Google Maps agar bisnismu tampil lebih kredibel.',
    },
    {
        icon: Percent,
        title: 'Tanpa Potongan Komisi',
        badge: 'Margin Terjaga',
        description:
            'Jualan langsung ke pelangganmu tanpa biaya per transaksi. Harga jual tetap kompetitif sementara keuntungan tokomu lebih maksimal.',
    },
    {
        icon: MessagesSquare,
        title: 'Checkout Web + Konfirmasi WhatsApp',
        badge: 'Konversi Tinggi',
        description:
            'Pelanggan checkout rapi dengan alamat dan metode bayar (COD atau Transfer), lalu konfirmasi langsung ke WhatsApp resmi tokomu.',
    },
    {
        icon: Package,
        title: 'Katalog Produk, Stok & Promo',
        badge: 'Siap Jualan',
        description:
            'Atur foto produk, kategori, stok otomatis, badge promo, hingga harga coret agar pelanggan lebih cepat mengambil keputusan beli.',
    },
    {
        icon: Palette,
        title: 'Tema Warna Sesuai Identitas',
        badge: 'Personal',
        description:
            'Ubah warna utama, tagline, dan deskripsi toko kapan saja. Etalase tokomu terasa seperti website custom, bukan template kaku.',
    },
    {
        icon: Database,
        title: 'Database Terpisah & Aman',
        badge: 'Arsitektur SaaS',
        description:
            'Setiap toko berjalan di database terisolasi. Data produk, transaksi, dan pelangganmu aman serta performa tetap ngebut saat trafik naik.',
    },
];

const steps = [
    {
        step: '01',
        duration: '~30 detik',
        title: 'Daftar & Klaim Subdomain',
        description:
            'Buat akun gratis, masukkan nama toko dan subdomain pilihanmu. Sistem langsung menyiapkan database dan etalase tokomu secara otomatis.',
    },
    {
        step: '02',
        duration: '~2 menit',
        title: 'Sesuaikan Produk & Warna',
        description:
            'Kami isi contoh produk awal agar etalase langsung hidup. Edit nama, foto, harga, nomor WhatsApp, dan warna brand sesuai selera.',
    },
    {
        step: '03',
        duration: 'Langsung Jualan',
        title: 'Sebar Link & Terima Order',
        description:
            'Pasang link toko di media sosial atau broadcast WhatsApp. Pantau pesanan Baru, Diproses, hingga Selesai dari satu dashboard.',
    },
];

const useCases = [
    {
        icon: Coffee,
        segment: 'Kuliner & Kopi Lokal',
        title: 'Terima pre-order & pengiriman harian lebih tertib',
        description:
            'Pembeli tinggal pilih varian menu, isi alamat kirim, dan konfirmasi via WhatsApp tanpa admin harus mengetik format order berulang kali.',
        highlight: 'Cocok untuk kedai kopi, bakery, katering, dan frozen food',
    },
    {
        icon: Shirt,
        segment: 'Fashion & Brand Lokal',
        title: 'Etalase bersih yang menaikkan citra merek',
        description:
            'Tampilkan foto katalog terbaik dengan warna tema senada identitas brand dan badge promo musiman tanpa gangguan iklan kompetitor.',
        highlight: 'Cocok untuk clothing line, hijab, tas, dan aksesori',
    },
    {
        icon: ShoppingBag,
        segment: 'Sembako & Kebutuhan Harian',
        title: 'Pelanggan tetap bisa belanja ulang dalam hitungan klik',
        description:
            'Susun kategori rapi untuk bahan pokok, minuman, dan kebutuhan rumah tangga dengan opsi pembayaran COD yang akrab bagi pelanggan sekitar.',
        highlight: 'Cocok untuk toko kelontong modern, minimarket, dan grosir',
    },
];

const plans = [
    {
        id: 'starter',
        name: 'Starter',
        price: 0,
        period: 'gratis selamanya',
        description:
            'Ideal untuk mulai punya website toko profesional pertama.',
        features: [
            '1 toko online dengan subdomain unik',
            'Etalase modern + keranjang + checkout',
            'Kelola produk, kategori, dan status pesanan',
            'Integrasi tombol & konfirmasi WhatsApp',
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
        description:
            'Untuk toko aktif yang ingin mendorong lebih banyak transaksi.',
        features: [
            'Semua fitur di paket Starter',
            'Badge promo & harga coret pemikat pembeli',
            'Kustomisasi branding & warna toko penuh',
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
        description: 'Untuk brand berkembang & operasional bervolume tinggi.',
        features: [
            'Semua fitur di paket Pro',
            'Kapasitas siap kelola multi-toko / cabang',
            'Pendampingan setup & migrasi katalog prioritas',
            'Kesiapan integrasi alur bisnis lanjutan',
            '0% potongan komisi penjualan',
        ],
        featured: false,
        cta: 'Pilih Paket Business',
    },
];

const faqs = [
    {
        question:
            'Apakah benar tidak ada potongan komisi untuk setiap transaksi?',
        answer: 'Benar. Tokoku tidak mengambil komisi persentase dari penjualanmu. Semua pembayaran dari pelanggan (transfer bank maupun COD) langsung menjadi milik tokomu 100%.',
    },
    {
        question: 'Apakah data toko saya aman dan terpisah dari toko lain?',
        answer: 'Ya. Setiap toko memiliki database sendiri yang dibuat dan dimigrasikan otomatis saat kamu mendaftar. Data produk, riwayat pesanan, dan informasi pelanggan satu toko tidak pernah bercampur dengan toko lain.',
    },
    {
        question:
            'Berapa lama waktu yang dibutuhkan sampai toko bisa diakses pembeli?',
        answer: 'Kurang dari satu menit. Begitu kamu mengisi nama toko dan subdomain, database dan etalase langsung aktif dan sudah terisi contoh produk yang bisa segera kamu ubah.',
    },
    {
        question: 'Bagaimana alur pelanggan saat membeli di toko saya?',
        answer: 'Pelanggan membuka link subdomain tokomu, memilih produk ke keranjang, lalu mengisi nama, nomor WhatsApp, alamat, dan memilih metode bayar (COD atau Transfer). Pesanan langsung masuk ke dashboard toko dan pelanggan dapat lanjut konfirmasi ke WhatsApp milikmu.',
    },
    {
        question:
            'Apakah saya perlu keahlian coding atau sewa hosting terpisah?',
        answer: 'Tidak sama sekali. Semua infrastruktur server, database, keamanan, hingga tampilan etalase responsif di HP dan desktop sudah kami sediakan.',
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
    const [subdomainInput, setSubdomainInput] = useState('kopisenja');
    const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    const createStoreHref = isLoggedIn
        ? createStore('saas-toko-online.test')
        : register();
    const sanitizedSubdomain =
        subdomainInput
            .toLowerCase()
            .replace(/[^a-z0-9-]/g, '')
            .replace(/^-+|-+$/g, '') || 'tokokamu';

    const renderThemeToggle = (compact = false) => (
        <div
            className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100/90 p-0.5 dark:border-slate-800 dark:bg-slate-900"
            role="group"
            aria-label="Pengaturan tampilan terang dan gelap"
        >
            <button
                type="button"
                onClick={() => updateAppearance('light')}
                aria-label="Aktifkan Light Mode"
                aria-pressed={!isDark}
                className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-all',
                    !isDark
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
                )}
            >
                <Sun className="size-3.5 text-amber-500" />
                {!compact && <span className="hidden lg:inline">Light</span>}
            </button>
            <button
                type="button"
                onClick={() => updateAppearance('dark')}
                aria-label="Aktifkan Dark Mode"
                aria-pressed={isDark}
                className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-all',
                    isDark
                        ? 'bg-slate-900 text-white shadow-xs dark:bg-indigo-600 dark:text-white'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
                )}
            >
                <Moon className="size-3.5 text-indigo-500 dark:text-indigo-200" />
                {!compact && <span className="hidden lg:inline">Dark</span>}
            </button>
        </div>
    );

    return (
        <>
            <Head title="Tokoku — Buat Toko Online Sendiri dalam 60 Detik" />

            <div className="min-h-screen bg-[#FAFBFD] text-slate-900 antialiased selection:bg-indigo-600 selection:text-white dark:bg-slate-950 dark:text-slate-100">
                {/* Top Announcement Bar */}
                <div className="border-b border-indigo-500/20 bg-slate-950 px-4 py-2 text-center text-xs text-slate-200 dark:border-slate-800 dark:bg-slate-900">
                    <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                            <Sparkles className="size-3.5" />
                            0% Komisi Transaksi
                        </span>
                        <span className="text-slate-500">•</span>
                        <span>
                            Paket Starter gratis selamanya tanpa kartu kredit
                        </span>
                        <span className="hidden text-slate-500 sm:inline">
                            •
                        </span>
                        <Link
                            href={createStoreHref}
                            className="hidden font-semibold text-white underline decoration-indigo-400 underline-offset-4 hover:text-indigo-300 sm:inline"
                        >
                            Buat toko sekarang →
                        </Link>
                    </span>
                </div>

                {/* Sticky Header */}
                <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
                    <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6">
                        <Link href="/" className="flex items-center gap-2.5">
                            <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-sm shadow-indigo-600/25">
                                <Store className="size-5" />
                            </span>
                            <span className="flex flex-col leading-none">
                                <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                                    Tokoku
                                </span>
                                <span className="text-[10px] font-medium tracking-wider text-slate-500 uppercase dark:text-slate-400">
                                    SaaS Commerce
                                </span>
                            </span>
                        </Link>

                        <nav
                            className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex dark:text-slate-300"
                            aria-label="Navigasi utama"
                        >
                            <a
                                href="#keunggulan"
                                className="transition-colors hover:text-slate-950 dark:hover:text-white"
                            >
                                Keunggulan
                            </a>
                            <a
                                href="#fitur"
                                className="transition-colors hover:text-slate-950 dark:hover:text-white"
                            >
                                Fitur
                            </a>
                            <a
                                href="#cara-kerja"
                                className="transition-colors hover:text-slate-950 dark:hover:text-white"
                            >
                                Cara Kerja
                            </a>
                            <a
                                href="#toko-demo"
                                className="transition-colors hover:text-slate-950 dark:hover:text-white"
                            >
                                Toko Demo
                            </a>
                            <a
                                href="#harga"
                                className="transition-colors hover:text-slate-950 dark:hover:text-white"
                            >
                                Harga
                            </a>
                            <a
                                href="#faq"
                                className="transition-colors hover:text-slate-950 dark:hover:text-white"
                            >
                                FAQ
                            </a>
                        </nav>

                        <div className="hidden items-center gap-2.5 md:flex">
                            {renderThemeToggle()}
                            {isLoggedIn ? (
                                <Button
                                    className="bg-indigo-600 text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-700"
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
                                        className="text-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                        asChild
                                    >
                                        <Link href={login()}>Masuk</Link>
                                    </Button>
                                    <Button
                                        className="bg-indigo-600 text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-700"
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

                        {/* Mobile Theme & Menu Toggle */}
                        <div className="flex items-center gap-2 md:hidden">
                            {renderThemeToggle(true)}
                            <button
                                type="button"
                                onClick={() =>
                                    setMobileMenuOpen((open) => !open)
                                }
                                className="inline-flex size-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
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

                    {/* Mobile Navigation Drawer */}
                    {mobileMenuOpen && (
                        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden dark:border-slate-800 dark:bg-slate-950">
                            <nav className="flex flex-col gap-3 text-sm font-medium text-slate-700 dark:text-slate-200">
                                <a
                                    href="#keunggulan"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="rounded-lg px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-900"
                                >
                                    Keunggulan
                                </a>
                                <a
                                    href="#fitur"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="rounded-lg px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-900"
                                >
                                    Fitur
                                </a>
                                <a
                                    href="#cara-kerja"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="rounded-lg px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-900"
                                >
                                    Cara Kerja
                                </a>
                                <a
                                    href="#toko-demo"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="rounded-lg px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-900"
                                >
                                    Toko Demo
                                </a>
                                <a
                                    href="#harga"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="rounded-lg px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-900"
                                >
                                    Harga
                                </a>
                                <a
                                    href="#faq"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="rounded-lg px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-900"
                                >
                                    FAQ
                                </a>
                            </nav>
                            <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                                {isLoggedIn ? (
                                    <Button
                                        className="w-full bg-indigo-600 text-white hover:bg-indigo-700"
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
                                            className="w-full dark:border-slate-700 dark:text-slate-100"
                                            asChild
                                        >
                                            <Link href={login()}>Masuk</Link>
                                        </Button>
                                        <Button
                                            className="w-full bg-indigo-600 text-white hover:bg-indigo-700"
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
                    {/* Hero Section */}
                    <section className="relative overflow-hidden border-b border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-950">
                        {/* Subtle Radial + Grid Pattern */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-15%,rgba(79,70,229,0.12),transparent)] dark:bg-[radial-gradient(ellipse_80%_50%_at_50%_-15%,rgba(99,102,241,0.22),transparent)]"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_20%,#000_40%,transparent_100%)] bg-[size:48px_48px] opacity-[0.22] dark:opacity-[0.07]"
                        />

                        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 pt-12 pb-16 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:pt-16 lg:pb-24">
                            <div className="lg:col-span-6">
                                <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                                    <Zap className="size-3.5 fill-indigo-600 text-indigo-600 dark:fill-indigo-400 dark:text-indigo-400" />
                                    Platform SaaS Toko Online untuk UMKM &amp;
                                    Brand Indonesia
                                </div>

                                <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-balance text-slate-950 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.1] dark:text-white">
                                    Buka Toko Online Profesional dalam{' '}
                                    <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-600 bg-clip-text text-transparent dark:from-indigo-400 dark:via-blue-400 dark:to-emerald-400">
                                        60 Detik
                                    </span>{' '}
                                    — Tanpa Potongan Komisi.
                                </h1>

                                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                                    Berhenti kehilangan margin di marketplace
                                    atau kewalahan rekap chat manual. Tokoku
                                    memberimu{' '}
                                    <span className="font-semibold text-slate-900 dark:text-white">
                                        subdomain sendiri, database terisolasi,
                                        etalase modern, dan checkout langsung ke
                                        WhatsApp
                                    </span>
                                    .
                                </p>

                                {/* Interactive Subdomain Claim Bar */}
                                <div className="mt-7 rounded-2xl border border-slate-200 bg-slate-50/90 p-2 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
                                    <label
                                        htmlFor="subdomain-preview"
                                        className="sr-only"
                                    >
                                        Coba ketik nama subdomain tokomu
                                    </label>
                                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                        <div className="flex min-w-0 flex-1 items-center rounded-xl border border-slate-200 bg-white px-3 py-2.5 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950">
                                            <Globe className="mr-2 size-4 shrink-0 text-slate-400 dark:text-slate-500" />
                                            <input
                                                id="subdomain-preview"
                                                type="text"
                                                value={subdomainInput}
                                                onChange={(e) =>
                                                    setSubdomainInput(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="namatokomu"
                                                className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
                                            />
                                            <span className="shrink-0 text-xs font-medium text-slate-400 dark:text-slate-500">
                                                .saas-toko-online.test
                                            </span>
                                        </div>
                                        <Button
                                            size="lg"
                                            className="shrink-0 bg-indigo-600 text-white shadow-md shadow-indigo-600/25 hover:bg-indigo-700"
                                            asChild
                                        >
                                            <Link href={createStoreHref}>
                                                Klaim Toko Gratis
                                                <ArrowRight className="size-4" />
                                            </Link>
                                        </Button>
                                    </div>
                                    <p className="mt-2 px-2 text-xs text-slate-500 dark:text-slate-400">
                                        Pratinjau alamat tokomu:{' '}
                                        <span className="font-semibold text-indigo-700 dark:text-indigo-400">
                                            http://{sanitizedSubdomain}
                                            .saas-toko-online.test
                                        </span>
                                    </p>
                                </div>

                                <div className="mt-6 flex flex-wrap items-center gap-3">
                                    {demoStoreUrl && (
                                        <Button
                                            size="lg"
                                            variant="outline"
                                            className="border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                                            asChild
                                        >
                                            <a
                                                href={demoStoreUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                Coba Toko Demo Langsung
                                                <ExternalLink className="size-4" />
                                            </a>
                                        </Button>
                                    )}
                                    <a
                                        href="#harga"
                                        className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-semibold text-slate-700 hover:text-indigo-700 dark:text-slate-300 dark:hover:text-indigo-400"
                                    >
                                        Lihat paket harga
                                        <ArrowRight className="size-3.5" />
                                    </a>
                                </div>

                                {/* Trust Strip */}
                                <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-100 pt-6 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-400">
                                    <span className="inline-flex items-center gap-1.5">
                                        <Check className="size-4 text-emerald-600 dark:text-emerald-400" />
                                        Tanpa kartu kredit
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <Check className="size-4 text-emerald-600 dark:text-emerald-400" />
                                        Contoh produk siap pakai
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
                                        <ShieldCheck className="size-4 text-indigo-600 dark:text-indigo-400" />
                                        {stats?.stores ?? 0} toko aktif di
                                        platform
                                    </span>
                                </div>
                            </div>

                            {/* Interactive Preview Mockup */}
                            <div className="lg:col-span-6">
                                <HeroInteractivePreview />
                            </div>
                        </div>
                    </section>

                    {/* Value Metrics Strip */}
                    <section className="border-b border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900/60">
                        <div className="mx-auto grid w-full max-w-7xl grid-cols-2 divide-y divide-slate-100 sm:divide-y-0 md:grid-cols-4 md:divide-x dark:divide-slate-800">
                            {trustMetrics.map((item) => (
                                <div
                                    key={item.label}
                                    className="px-4 py-6 sm:px-6"
                                >
                                    <p className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
                                        {item.value}
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-indigo-700 dark:text-indigo-400">
                                        {item.label}
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                        {item.detail}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Comparison Section: Why Switch to Tokoku */}
                    <section
                        id="keunggulan"
                        className="scroll-mt-20 py-16 lg:py-24"
                    >
                        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
                            <div className="mx-auto max-w-2xl text-center">
                                <Badge
                                    variant="secondary"
                                    className="mb-3 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                                >
                                    Kenapa Beralih ke Tokoku?
                                </Badge>
                                <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                                    Kendalikan margin dan pelangganmu sendiri
                                </h2>
                                <p className="mt-3 text-slate-600 dark:text-slate-300">
                                    Jualan di media sosial dan marketplace bagus
                                    untuk mencari trafik, tapi toko online
                                    pribadi membuat pembeli setia kembali
                                    langsung kepadamu.
                                </p>
                            </div>

                            <div className="mt-12 grid gap-6 lg:grid-cols-2">
                                {/* Old Way */}
                                <div className="rounded-2xl border border-slate-200 bg-white p-7 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
                                    <div className="flex items-center gap-3">
                                        <span className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                                            <XCircle className="size-5" />
                                        </span>
                                        <div>
                                            <p className="text-xs font-semibold tracking-wide text-rose-600 uppercase dark:text-rose-400">
                                                Cara Lama
                                            </p>
                                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                                                Hanya mengandalkan chat manual
                                                &amp; marketplace
                                            </h3>
                                        </div>
                                    </div>
                                    <ul className="mt-6 space-y-3.5 text-sm text-slate-600 dark:text-slate-300">
                                        {painPoints.map((point) => (
                                            <li
                                                key={point}
                                                className="flex items-start gap-3"
                                            >
                                                <XCircle className="mt-0.5 size-4.5 shrink-0 text-rose-500 dark:text-rose-400" />
                                                <span>{point}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {/* Tokoku Way */}
                                <div className="relative overflow-hidden rounded-2xl border-2 border-indigo-600 bg-gradient-to-br from-indigo-50/60 via-white to-emerald-50/50 p-7 shadow-lg shadow-indigo-600/5 sm:p-8 dark:border-indigo-500 dark:from-indigo-950/60 dark:via-slate-900 dark:to-emerald-950/40">
                                    <div className="flex items-center gap-3">
                                        <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                                            <CheckCircle2 className="size-5" />
                                        </span>
                                        <div>
                                            <p className="text-xs font-semibold tracking-wide text-indigo-700 uppercase dark:text-indigo-400">
                                                Dengan Tokoku
                                            </p>
                                            <h3 className="text-lg font-bold text-slate-950 dark:text-white">
                                                Rumah digital milik bisnismu
                                                seutuhnya
                                            </h3>
                                        </div>
                                    </div>
                                    <ul className="mt-6 space-y-3.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                                        {tokokuWins.map((win) => (
                                            <li
                                                key={win}
                                                className="flex items-start gap-3"
                                            >
                                                <CheckCircle2 className="mt-0.5 size-4.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                                <span>{win}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Features Bento Grid */}
                    <section
                        id="fitur"
                        className="scroll-mt-20 border-t border-slate-200/80 bg-white py-16 lg:py-24 dark:border-slate-800 dark:bg-slate-950"
                    >
                        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
                            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                                <div className="max-w-2xl">
                                    <Badge
                                        variant="secondary"
                                        className="mb-3 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                    >
                                        Fitur Lengkap
                                    </Badge>
                                    <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                                        Semua yang dibutuhkan untuk jualan
                                        online lebih serius
                                    </h2>
                                    <p className="mt-3 text-slate-600 dark:text-slate-300">
                                        Dirancang khusus untuk kebutuhan penjual
                                        Indonesia: cepat diakses dari HP, akrab
                                        dengan WhatsApp, dan mudah dikelola
                                        pemilik toko.
                                    </p>
                                </div>
                                <Button
                                    variant="outline"
                                    className="self-start md:self-auto dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-900"
                                    asChild
                                >
                                    <Link href={createStoreHref}>
                                        Coba Semua Fitur Gratis
                                        <ArrowRight className="size-4" />
                                    </Link>
                                </Button>
                            </div>

                            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {features.map((feature) => (
                                    <article
                                        key={feature.title}
                                        className="group relative flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/40 dark:hover:shadow-black/30"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-500/15 dark:text-indigo-400">
                                                <feature.icon className="size-5" />
                                            </span>
                                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                                {feature.badge}
                                            </span>
                                        </div>
                                        <h3 className="mt-5 text-lg font-bold text-slate-950 dark:text-white">
                                            {feature.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                            {feature.description}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Dark Showcase Band: Owner Dashboard Experience */}
                    <section className="relative overflow-hidden bg-slate-950 py-16 text-white lg:py-24 dark:border-y dark:border-slate-800 dark:bg-slate-900/60">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 left-1/2 h-96 w-[48rem] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-3xl"
                        />
                        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
                            <div className="lg:col-span-5">
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">
                                    <TrendingUp className="size-3.5" />
                                    Panel Kelola Toko Terpadu
                                </span>
                                <h2 className="mt-4 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                                    Satu dashboard rapi untuk memantau produk,
                                    omzet, dan order.
                                </h2>
                                <p className="mt-4 leading-relaxed text-slate-300">
                                    Tidak perlu lagi pindah-pindah aplikasi
                                    catatan atau spreadsheet. Setiap pesanan
                                    dari etalase langsung tercatat dengan detail
                                    lengkap pelanggan.
                                </p>

                                <ul className="mt-7 space-y-4 text-sm text-slate-200">
                                    <li className="flex items-start gap-3">
                                        <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                                            <Check className="size-3.5" />
                                        </span>
                                        <div>
                                            <p className="font-semibold text-white">
                                                Tracking status pesanan yang
                                                jelas
                                            </p>
                                            <p className="text-slate-400">
                                                Ubah status dari Baru → Diproses
                                                → Selesai dengan satu klik.
                                            </p>
                                        </div>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                                            <Check className="size-3.5" />
                                        </span>
                                        <div>
                                            <p className="font-semibold text-white">
                                                Multi-toko dalam satu akun
                                                pemilik
                                            </p>
                                            <p className="text-slate-400">
                                                Punya lebih dari satu brand?
                                                Kelola seluruh toko dari satu
                                                halaman dashboard pusat.
                                            </p>
                                        </div>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                                            <Check className="size-3.5" />
                                        </span>
                                        <div>
                                            <p className="font-semibold text-white">
                                                Pengaturan identitas instan
                                            </p>
                                            <p className="text-slate-400">
                                                Atur nomor WhatsApp, alamat
                                                toko, dan warna utama tanpa
                                                downtime.
                                            </p>
                                        </div>
                                    </li>
                                </ul>
                            </div>

                            {/* Dark UI Mock Panel */}
                            <div className="lg:col-span-7">
                                <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-2xl sm:p-6">
                                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                                        <div>
                                            <p className="text-xs text-slate-400">
                                                Ringkasan Performa • 30 Hari
                                                Terakhir
                                            </p>
                                            <p className="text-lg font-bold text-white">
                                                Toko Berkah Nusantara
                                            </p>
                                        </div>
                                        <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
                                            ● Database Terhubung
                                        </span>
                                    </div>

                                    <div className="mt-5 grid gap-3 sm:grid-cols-3">
                                        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                                            <p className="text-xs text-slate-400">
                                                Total Pendapatan
                                            </p>
                                            <p className="mt-1 text-xl font-bold text-white">
                                                Rp18.450.000
                                            </p>
                                            <p className="mt-1 text-xs text-emerald-400">
                                                0% potongan platform
                                            </p>
                                        </div>
                                        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                                            <p className="text-xs text-slate-400">
                                                Total Pesanan
                                            </p>
                                            <p className="mt-1 text-xl font-bold text-white">
                                                142 Order
                                            </p>
                                            <p className="mt-1 text-xs text-amber-400">
                                                4 menunggu diproses
                                            </p>
                                        </div>
                                        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                                            <p className="text-xs text-slate-400">
                                                Katalog Produk
                                            </p>
                                            <p className="mt-1 text-xl font-bold text-white">
                                                36 Item
                                            </p>
                                            <p className="mt-1 text-xs text-slate-400">
                                                5 kategori aktif
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                                        <div className="mb-3 flex items-center justify-between text-xs">
                                            <span className="font-semibold text-slate-200">
                                                Alur Pesanan Masuk
                                            </span>
                                            <span className="text-slate-400">
                                                Otomatis dari Etalase
                                            </span>
                                        </div>
                                        <div className="space-y-2.5">
                                            {[
                                                {
                                                    id: '#ORD-8821',
                                                    name: 'Budi Santoso • 2x Beras Premium 5kg',
                                                    amount: 'Rp137.000',
                                                    badge: 'Baru',
                                                    badgeStyle:
                                                        'bg-amber-500/20 text-amber-300',
                                                },
                                                {
                                                    id: '#ORD-8820',
                                                    name: 'Nadia Putri • 3x Kopi Robusta 200g',
                                                    amount: 'Rp96.000',
                                                    badge: 'Diproses',
                                                    badgeStyle:
                                                        'bg-blue-500/20 text-blue-300',
                                                },
                                                {
                                                    id: '#ORD-8819',
                                                    name: 'Hendra Wijaya • Paket Sembako Hemat',
                                                    amount: 'Rp215.000',
                                                    badge: 'Selesai',
                                                    badgeStyle:
                                                        'bg-emerald-500/20 text-emerald-300',
                                                },
                                            ].map((row) => (
                                                <div
                                                    key={row.id}
                                                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-800/80 bg-slate-900/70 px-3 py-2.5 text-xs"
                                                >
                                                    <div className="min-w-0">
                                                        <p className="truncate font-semibold text-white">
                                                            {row.name}
                                                        </p>
                                                        <p className="text-slate-400">
                                                            {row.id}
                                                        </p>
                                                    </div>
                                                    <div className="flex shrink-0 items-center gap-2.5">
                                                        <span className="font-bold text-slate-200">
                                                            {row.amount}
                                                        </span>
                                                        <span
                                                            className={cn(
                                                                'rounded-full px-2 py-0.5 text-[11px] font-semibold',
                                                                row.badgeStyle,
                                                            )}
                                                        >
                                                            {row.badge}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* How It Works */}
                    <section
                        id="cara-kerja"
                        className="scroll-mt-20 py-16 lg:py-24"
                    >
                        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
                            <div className="mx-auto max-w-2xl text-center">
                                <Badge
                                    variant="secondary"
                                    className="mb-3 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                                >
                                    3 Langkah Mudah
                                </Badge>
                                <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                                    Dari daftar sampai terima order pertama
                                </h2>
                                <p className="mt-3 text-slate-600 dark:text-slate-300">
                                    Tanpa instalasi rumit. Semua berjalan
                                    langsung dari browser.
                                </p>
                            </div>

                            <div className="relative mt-12 grid gap-6 md:grid-cols-3">
                                {steps.map((step) => (
                                    <article
                                        key={step.step}
                                        className="relative rounded-2xl border border-slate-200 bg-white p-7 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-slate-950 text-sm font-bold text-white dark:bg-indigo-600">
                                                {step.step}
                                            </span>
                                            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                                                {step.duration}
                                            </span>
                                        </div>
                                        <h3 className="mt-5 text-lg font-bold text-slate-950 dark:text-white">
                                            {step.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                            {step.description}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Live Featured Stores */}
                    <section
                        id="toko-demo"
                        className="scroll-mt-20 border-y border-slate-200/80 bg-white py-16 lg:py-24 dark:border-slate-800 dark:bg-slate-950"
                    >
                        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
                            <div className="flex flex-wrap items-end justify-between gap-4">
                                <div>
                                    <Badge
                                        variant="secondary"
                                        className="mb-3 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                                    >
                                        Etalase Nyata
                                    </Badge>
                                    <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                                        Lihat toko yang sudah berjalan di Tokoku
                                    </h2>
                                    <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">
                                        Klik kartu toko di bawah untuk merasakan
                                        langsung kecepatan etalase asli —
                                        masing-masing dengan subdomain dan
                                        database terpisah.
                                    </p>
                                </div>
                                <Button
                                    variant="outline"
                                    className="dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-900"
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
                                            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-lg hover:shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/50 dark:hover:shadow-black/30"
                                        >
                                            <div>
                                                <div className="flex items-start justify-between gap-3">
                                                    <span className="flex size-11 items-center justify-center rounded-xl bg-slate-950 text-white transition-colors group-hover:bg-indigo-600 dark:bg-slate-800">
                                                        <Store className="size-5" />
                                                    </span>
                                                    <Badge
                                                        variant="secondary"
                                                        className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                                    >
                                                        {PLAN_LABELS[
                                                            store.plan
                                                        ] ?? store.plan}
                                                    </Badge>
                                                </div>
                                                <h3 className="mt-5 text-lg font-bold text-slate-950 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-400">
                                                    {store.name}
                                                </h3>
                                                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                                    {store.description ??
                                                        'Toko online aktif di platform Tokoku.'}
                                                </p>
                                            </div>
                                            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-semibold text-indigo-700 dark:border-slate-800 dark:text-indigo-400">
                                                <span>Kunjungi etalase</span>
                                                <ExternalLink className="size-4 transition-transform group-hover:translate-x-0.5" />
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            ) : (
                                <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900/60">
                                    <Store className="size-8 text-slate-400 dark:text-slate-500" />
                                    <p className="mt-3 font-semibold text-slate-900 dark:text-white">
                                        Jadilah toko pertama yang tampil di
                                        etalase unggulan
                                    </p>
                                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                        Buat toko gratis sekarang hanya dalam 60
                                        detik.
                                    </p>
                                    <Button
                                        className="mt-5 bg-indigo-600 text-white hover:bg-indigo-700"
                                        asChild
                                    >
                                        <Link href={createStoreHref}>
                                            Buat Toko Gratis
                                        </Link>
                                    </Button>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Use Cases / Segments */}
                    <section className="py-16 lg:py-24">
                        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
                            <div className="mx-auto max-w-2xl text-center">
                                <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                                    Cocok untuk berbagai model bisnis
                                </h2>
                                <p className="mt-3 text-slate-600 dark:text-slate-300">
                                    Apapun produk yang kamu jual, etalase Tokoku
                                    menyesuaikan alur belanja pelangganmu.
                                </p>
                            </div>

                            <div className="mt-12 grid gap-6 md:grid-cols-3">
                                {useCases.map((item) => (
                                    <article
                                        key={item.segment}
                                        className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-slate-900"
                                    >
                                        <div>
                                            <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                                <item.icon className="size-3.5 text-indigo-600 dark:text-indigo-400" />
                                                {item.segment}
                                            </span>
                                            <h3 className="mt-4 text-lg font-bold text-slate-950 dark:text-white">
                                                {item.title}
                                            </h3>
                                            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                                {item.description}
                                            </p>
                                        </div>
                                        <p className="mt-6 border-t border-slate-100 pt-4 text-xs font-medium text-indigo-700 dark:border-slate-800 dark:text-indigo-400">
                                            {item.highlight}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Pricing */}
                    <section
                        id="harga"
                        className="scroll-mt-20 border-t border-slate-200/80 bg-white py-16 lg:py-24 dark:border-slate-800 dark:bg-slate-950"
                    >
                        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
                            <div className="mx-auto max-w-2xl text-center">
                                <Badge
                                    variant="secondary"
                                    className="mb-3 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                                >
                                    Harga Transparan
                                </Badge>
                                <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                                    Mulai gratis, upgrade hanya saat bisnismu
                                    siap
                                </h2>
                                <p className="mt-3 text-slate-600 dark:text-slate-300">
                                    Semua paket bebas potongan komisi transaksi.
                                    Tidak ada biaya tersembunyi.
                                </p>
                            </div>

                            <div className="mt-12 grid items-stretch gap-6 md:grid-cols-3">
                                {plans.map((plan) => (
                                    <article
                                        key={plan.id}
                                        className={cn(
                                            'relative flex flex-col rounded-2xl border bg-white p-7 transition-shadow dark:bg-slate-900',
                                            plan.featured
                                                ? 'border-indigo-600 shadow-xl ring-4 ring-indigo-600/10 dark:border-indigo-500 dark:ring-indigo-500/20'
                                                : 'border-slate-200 hover:shadow-md dark:border-slate-800',
                                        )}
                                    >
                                        {plan.featured && (
                                            <Badge className="absolute -top-3 left-7 border-0 bg-indigo-600 px-3 py-1 text-white shadow-sm">
                                                Paling Populer
                                            </Badge>
                                        )}
                                        <div>
                                            <h3 className="text-lg font-bold text-slate-950 dark:text-white">
                                                {plan.name}
                                            </h3>
                                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                                {plan.description}
                                            </p>
                                        </div>

                                        <div className="mt-6 border-b border-slate-100 pb-6 dark:border-slate-800">
                                            <span className="text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                                                {plan.price === 0
                                                    ? 'Rp0'
                                                    : formatRupiah(plan.price)}
                                            </span>
                                            <span className="ml-1.5 text-sm text-slate-500 dark:text-slate-400">
                                                / {plan.period}
                                            </span>
                                        </div>

                                        <ul className="mt-6 flex-1 space-y-3 text-sm text-slate-700 dark:text-slate-300">
                                            {plan.features.map((feature) => (
                                                <li
                                                    key={feature}
                                                    className="flex items-start gap-2.5"
                                                >
                                                    <Check className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                                    <span>{feature}</span>
                                                </li>
                                            ))}
                                        </ul>

                                        <Button
                                            size="lg"
                                            className={cn(
                                                'mt-8 w-full',
                                                plan.featured
                                                    ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                                                    : 'dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800',
                                            )}
                                            variant={
                                                plan.featured
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            asChild
                                        >
                                            <Link href={createStoreHref}>
                                                {plan.cta}
                                            </Link>
                                        </Button>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* FAQ */}
                    <section
                        id="faq"
                        className="scroll-mt-20 border-t border-slate-200/80 py-16 lg:py-24 dark:border-slate-800"
                    >
                        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
                            <div className="text-center">
                                <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                                    Pertanyaan yang sering ditanyakan
                                </h2>
                                <p className="mt-3 text-slate-600 dark:text-slate-300">
                                    Masih ragu sebelum memulai? Berikut jawaban
                                    untuk hal yang paling sering ditanyakan
                                    calon pemilik toko.
                                </p>
                            </div>

                            <div className="mt-10 space-y-3">
                                {faqs.map((faq, index) => {
                                    const isOpen = openFaqIndex === index;
                                    return (
                                        <div
                                            key={faq.question}
                                            className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors dark:border-slate-800 dark:bg-slate-900"
                                        >
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setOpenFaqIndex(
                                                        isOpen ? null : index,
                                                    )
                                                }
                                                className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-semibold text-slate-950 hover:bg-slate-50/70 dark:text-white dark:hover:bg-slate-800/60"
                                                aria-expanded={isOpen}
                                            >
                                                <span>{faq.question}</span>
                                                <ChevronDown
                                                    className={cn(
                                                        'size-5 shrink-0 text-slate-500 transition-transform duration-200 dark:text-slate-400',
                                                        isOpen &&
                                                            'rotate-180 text-indigo-600 dark:text-indigo-400',
                                                    )}
                                                />
                                            </button>
                                            {isOpen && (
                                                <div className="border-t border-slate-100 px-6 py-4 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                                                    {faq.answer}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    {/* Final High-Conversion CTA */}
                    <section className="px-4 pb-16 sm:px-6 lg:pb-24">
                        <div className="relative mx-auto w-full max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-blue-900 px-6 py-14 text-white shadow-2xl sm:px-12 lg:py-16 dark:border dark:border-indigo-500/20">
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-indigo-500/30 blur-3xl"
                            />
                            <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
                                <div className="max-w-2xl">
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-indigo-200">
                                        <Sparkles className="size-3.5" />
                                        Siap Go Online Hari Ini
                                    </span>
                                    <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
                                        Bangun toko onlinemu sendiri dan simpan
                                        100% keuntungannya.
                                    </h2>
                                    <p className="mt-3 text-base text-slate-300">
                                        Daftar gratis sekarang. Subdomain unik,
                                        katalog awal, dan database khusus tokomu
                                        langsung aktif dalam 60 detik.
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-3">
                                    <Button
                                        size="lg"
                                        className="bg-white font-semibold text-slate-950 hover:bg-slate-100"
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
                                            className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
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
                        </div>
                    </section>
                </main>

                {/* Footer */}
                <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
                    <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
                        <div className="md:col-span-2">
                            <Link
                                href="/"
                                className="flex items-center gap-2.5"
                            >
                                <span className="flex size-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                                    <Store className="size-4.5" />
                                </span>
                                <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                                    Tokoku
                                </span>
                            </Link>
                            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                Platform SaaS toko online multi-tenant untuk
                                UMKM dan brand lokal Indonesia. Setiap toko
                                mendapat subdomain sendiri dan database
                                terisolasi.
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-semibold tracking-wider text-slate-900 uppercase dark:text-white">
                                Navigasi
                            </p>
                            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                                <li>
                                    <a
                                        href="#keunggulan"
                                        className="hover:text-slate-950 dark:hover:text-white"
                                    >
                                        Keunggulan
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="#fitur"
                                        className="hover:text-slate-950 dark:hover:text-white"
                                    >
                                        Fitur Lengkap
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="#toko-demo"
                                        className="hover:text-slate-950 dark:hover:text-white"
                                    >
                                        Toko Demo
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="#harga"
                                        className="hover:text-slate-950 dark:hover:text-white"
                                    >
                                        Paket Harga
                                    </a>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <p className="text-xs font-semibold tracking-wider text-slate-900 uppercase dark:text-white">
                                Akun
                            </p>
                            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                                {isLoggedIn ? (
                                    <>
                                        <li>
                                            <Link
                                                href={dashboard(
                                                    'saas-toko-online.test',
                                                )}
                                                className="hover:text-slate-950 dark:hover:text-white"
                                            >
                                                Dashboard Saya
                                            </Link>
                                        </li>
                                        <li>
                                            <Link
                                                href={createStore(
                                                    'saas-toko-online.test',
                                                )}
                                                className="hover:text-slate-950 dark:hover:text-white"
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
                                                className="hover:text-slate-950 dark:hover:text-white"
                                            >
                                                Masuk Pemilik Toko
                                            </Link>
                                        </li>
                                        <li>
                                            <Link
                                                href={register()}
                                                className="hover:text-slate-950 dark:hover:text-white"
                                            >
                                                Daftar Gratis
                                            </Link>
                                        </li>
                                    </>
                                )}
                            </ul>
                        </div>
                    </div>

                    <div className="border-t border-slate-100 dark:border-slate-800">
                        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-slate-500 sm:px-6 dark:text-slate-400">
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
