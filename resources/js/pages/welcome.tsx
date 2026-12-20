import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Check,
    Database,
    ExternalLink,
    Globe,
    MessagesSquare,
    Package,
    Palette,
    ShoppingBag,
    Store,
} from 'lucide-react';
import { ProductImage } from '@/components/storefront/product-image';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatRupiah } from '@/lib/format';
import { dashboard, login, register } from '@/routes';
import { PLAN_LABELS, type ManagedStore } from '@/types/store';

type FeaturedStore = Pick<ManagedStore, 'name' | 'description' | 'plan' | 'url'>;

const features = [
    {
        icon: Globe,
        title: 'Alamat toko sendiri',
        description:
            'Setiap toko mendapat subdomain unik, misalnya tokokamu.tokoku.test — siap dibagikan ke pelanggan dan media sosial.',
    },
    {
        icon: Database,
        title: 'Database terpisah per toko',
        description:
            'Data tiap toko tersimpan di database sendiri dengan stancl/tenancy. Aman, terisolasi, dan mudah dibackup per toko.',
    },
    {
        icon: Package,
        title: 'Kelola produk & kategori',
        description:
            'Tambah produk dengan harga, stok, foto, dan badge promo. Kategori fleksibel untuk menyusun katalog sesuai bisnismu.',
    },
    {
        icon: ShoppingBag,
        title: 'Pesanan langsung masuk',
        description:
            'Pelanggan checkout dari etalase, pesananmu muncul di dashboard dengan status Baru, Diproses, Selesai, atau Batal.',
    },
    {
        icon: MessagesSquare,
        title: 'Checkout plus WhatsApp',
        description:
            'Pembeli bisa checkout di website lalu konfirmasi lewat WhatsApp dengan nomor tokomu. Akrab untuk UMKM Indonesia.',
    },
    {
        icon: Palette,
        title: 'Tema warna toko',
        description:
            'Atur warna utama, tagline, dan deskripsi toko. Etalase tiap toko tampil dengan identitasnya sendiri, bukan templatenya.',
    },
];

const steps = [
    {
        title: 'Daftar & buat toko',
        description:
            'Buat akun, pilih nama toko dan subdomain yang kamu mau, lalu pilih paket. Database toko langsung dibuatkan otomatis.',
    },
    {
        title: 'Isi katalog produk',
        description:
            'Kami siapkan contoh produk agar etalase tidak kosong. Edit nama, harga, stok, dan fotonya dari panel kelola toko.',
    },
    {
        title: 'Bagikan & terima pesanan',
        description:
            'Sebarkan link tokomu. Pesanan dari pelanggan masuk ke dashboard dan bisa kamu proses sampai selesai.',
    },
];

const plans = [
    {
        id: 'starter',
        name: 'Starter',
        price: 0,
        period: 'gratis selamanya',
        description: 'Untuk memulai jualan online pertamamu.',
        features: ['1 toko dengan subdomain', 'Etalase + keranjang + checkout', 'Kelola produk & pesanan', 'Tema warna toko'],
        featured: false,
    },
    {
        id: 'pro',
        name: 'Pro',
        price: 49000,
        period: 'per bulan',
        description: 'Untuk toko yang mulai rutin berjualan.',
        features: ['Semua fitur Starter', 'Badge & harga coret promo', 'Prioritas dukungan', 'Cocok untuk toko aktif'],
        featured: true,
    },
    {
        id: 'business',
        name: 'Business',
        price: 149000,
        period: 'per bulan',
        description: 'Untuk brand dan toko bervolume besar.',
        features: ['Semua fitur Pro', 'Bisa dikembangkan multi-toko', 'Pendampingan setup prioritas', 'Siap integrasi lanjutan'],
        featured: false,
    },
];

const faqs = [
    {
        question: 'Apakah data toko saya terpisah dari toko lain?',
        answer:
            'Ya. Setiap toko memiliki database sendiri yang dibuat dan dimigrasikan otomatis oleh stancl/tenancy saat toko dibuat. Produk dan pesanan satu toko tidak pernah tercampur dengan toko lain.',
    },
    {
        question: 'Bisakah pelanggan langsung membeli dari website?',
        answer:
            'Bisa. Pelanggan memilih produk, memasukkannya ke keranjang, lalu mengisi formulir checkout (nama, nomor WhatsApp, alamat, metode pembayaran COD atau transfer). Pesanan langsung tercatat di dashboard tokomu.',
    },
    {
        question: 'Bagaimana cara pelanggan menghubungi saya?',
        answer:
            'Atur nomor WhatsApp di pengaturan toko. Tombol chat melayang akan muncul di etalase dan pelanggan bisa konfirmasi pesanan langsung ke nomor tersebut.',
    },
    {
        question: 'Berapa biaya untuk memulai?',
        answer:
            'Paket Starter gratis selamanya. Kamu hanya perlu membayar ketika naik ke Pro atau Business untuk fitur tambahan.',
    },
];

const mockProducts = [
    {
        name: 'Beras Premium 5kg',
        price: 68500,
        image:
            'https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=600&auto=format&fit=crop',
    },
    {
        name: 'Kopi Bubuk Robusta 200g',
        price: 32000,
        image:
            'https://images.unsplash.com/photo-1447933601403-0c6688d55076?q=80&w=600&auto=format&fit=crop',
    },
    {
        name: 'Susu UHT Full Cream 1L',
        price: 19500,
        image:
            'https://images.unsplash.com/photo-1550583724-b2692b85b150?q=80&w=600&auto=format&fit=crop',
    },
    {
        name: 'Teh Melati Celup',
        price: 14500,
        image:
            'https://images.unsplash.com/photo-1544787219-7f47ccb76574?q=80&w=600&auto=format&fit=crop',
    },
];

export default function Welcome() {
    const page = usePage();
    const auth = page.props.auth as { user: unknown } | undefined;
    const stats = page.props.stats as { stores: number } | undefined;
    const featuredStores = (page.props.featuredStores as FeaturedStore[] | undefined) ?? [];
    const demoStoreUrl = page.props.demoStoreUrl as string | null | undefined;
    const isLoggedIn = Boolean(auth?.user);

    const createStoreHref = isLoggedIn ? '/stores/create' : register();

    return (
        <>
            <Head title="Tokoku — Platform Toko Online Multi-Tenant" />

            <div className="min-h-screen bg-white text-slate-900 antialiased">
                <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6">
                        <Link href="/" className="flex items-center gap-2.5">
                            <span className="flex size-9 items-center justify-center rounded-lg bg-blue-600 text-white">
                                <Store className="size-5" />
                            </span>
                            <span className="text-lg font-bold tracking-tight">Tokoku</span>
                        </Link>

                        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
                            <a href="#fitur" className="hover:text-slate-900">
                                Fitur
                            </a>
                            <a href="#cara-kerja" className="hover:text-slate-900">
                                Cara Kerja
                            </a>
                            <a href="#harga" className="hover:text-slate-900">
                                Harga
                            </a>
                            <a href="#toko-demo" className="hover:text-slate-900">
                                Toko Demo
                            </a>
                        </nav>

                        <div className="flex items-center gap-2">
                            {isLoggedIn ? (
                                <Button asChild>
                                    <Link href={dashboard('saas-toko-online.test')}>Ke Dashboard</Link>
                                </Button>
                            ) : (
                                <>
                                    <Button variant="ghost" asChild>
                                        <Link href={login()}>Masuk</Link>
                                    </Button>
                                    <Button asChild>
                                        <Link href={register()}>Daftar Gratis</Link>
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <main>
                    {/* Hero */}
                    <section className="border-b border-slate-100">
                        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
                            <div>
                                <Badge variant="secondary" className="mb-5">
                                    Platform SaaS multi-tenant untuk UMKM Indonesia
                                </Badge>
                                <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">
                                    Satu platform, banyak toko — masing-masing dengan rumah
                                    digitalnya sendiri.
                                </h1>
                                <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
                                    {
                                        'Tokoku memberi setiap penjual subdomain dan database sendiri. Kamu fokus jualan, kami yang mengurus sisanya: etalase, keranjang, checkout, sampai pesanan masuk ke dashboard.'
                                    }
                                </p>

                                <div className="mt-8 flex flex-wrap gap-3">
                                    <Button size="lg" asChild>
                                        <Link href={createStoreHref}>
                                            Buat Toko Gratis
                                            <ArrowRight className="size-4" />
                                        </Link>
                                    </Button>
                                    {demoStoreUrl && (
                                        <Button size="lg" variant="outline" asChild>
                                            <a href={demoStoreUrl} target="_blank" rel="noreferrer">
                                                Lihat Toko Demo
                                                <ExternalLink className="size-4" />
                                            </a>
                                        </Button>
                                    )}
                                </div>

                                <ul className="mt-6 space-y-2 text-sm text-slate-600">
                                    {[
                                        'Tanpa kartu kredit untuk paket Starter',
                                        'Subdomain toko langsung aktif setelah dibuat',
                                        'Database terpisah untuk setiap toko',
                                    ].map((item) => (
                                        <li key={item} className="flex items-center gap-2">
                                            <Check className="size-4 shrink-0 text-emerald-600" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>

                                <p className="mt-8 text-sm text-slate-500">
                                    Sudah ada{' '}
                                    <span className="font-semibold text-slate-900">
                                        {stats?.stores ?? 0} toko
                                    </span>{' '}
                                    berjualan di Tokoku.
                                </p>
                            </div>

                            {/* Storefront mock */}
                            <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-xl">
                                <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-4 py-3">
                                    <span className="size-2.5 rounded-full bg-red-400" />
                                    <span className="size-2.5 rounded-full bg-amber-400" />
                                    <span className="size-2.5 rounded-full bg-emerald-400" />
                                    <span className="ml-3 truncate rounded-md bg-white px-3 py-1 text-xs text-slate-500">
                                        demo.saas-toko-online.test
                                    </span>
                                </div>
                                <div className="bg-white p-5">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2.5">
                                            <span className="flex size-9 items-center justify-center rounded-lg bg-emerald-700 text-white">
                                                <Store className="size-4.5" />
                                            </span>
                                            <div className="leading-tight">
                                                <p className="text-sm font-semibold">
                                                    Toko Berkah Nusantara
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    Sembako segar untuk keluarga
                                                </p>
                                            </div>
                                        </div>
                                        <Badge className="border-0 bg-emerald-700 text-white">
                                            Buka
                                        </Badge>
                                    </div>

                                    <div className="mt-5 grid grid-cols-2 gap-3">
                                        {mockProducts.map((product) => (
                                            <div
                                                key={product.name}
                                                className="overflow-hidden rounded-lg border border-slate-200"
                                            >
                                                <ProductImage
                                                    src={product.image}
                                                    alt={product.name}
                                                    className="aspect-[4/3] w-full object-cover"
                                                />
                                                <div className="p-2.5">
                                                    <p className="truncate text-xs font-medium">
                                                        {product.name}
                                                    </p>
                                                    <p className="text-xs font-bold text-slate-900">
                                                        {formatRupiah(product.price)}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Features */}
                    <section id="fitur" className="scroll-mt-20">
                        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
                            <div className="max-w-2xl">
                                <h2 className="text-3xl font-bold tracking-tight">
                                    Semua yang dibutuhkan toko online modern
                                </h2>
                                <p className="mt-3 text-slate-600">
                                    Dibangun di atas Laravel Tenancy (stancl/tenancy): satu
                                    aplikasi, banyak tenant, database terisolasi untuk setiap
                                    toko.
                                </p>
                            </div>

                            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {features.map((feature) => (
                                    <article
                                        key={feature.title}
                                        className="rounded-xl border border-slate-200 p-6"
                                    >
                                        <span className="inline-flex size-11 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                                            <feature.icon className="size-5.5" />
                                        </span>
                                        <h3 className="mt-4 font-semibold">{feature.title}</h3>
                                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                            {feature.description}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* How it works */}
                    <section id="cara-kerja" className="scroll-mt-20 bg-slate-50">
                        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
                            <h2 className="text-3xl font-bold tracking-tight">Cara kerjanya</h2>
                            <div className="mt-10 grid gap-6 md:grid-cols-3">
                                {steps.map((step, index) => (
                                    <article
                                        key={step.title}
                                        className="rounded-xl border border-slate-200 bg-white p-6"
                                    >
                                        <span className="flex size-9 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">
                                            {index + 1}
                                        </span>
                                        <h3 className="mt-4 font-semibold">{step.title}</h3>
                                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                            {step.description}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Demo stores */}
                    <section id="toko-demo" className="scroll-mt-20">
                        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
                            <div className="flex flex-wrap items-end justify-between gap-4">
                                <div>
                                    <h2 className="text-3xl font-bold tracking-tight">
                                        Toko yang sudah berjualan
                                    </h2>
                                    <p className="mt-2 text-slate-600">
                                        Klik untuk membuka etalase aslinya — subdomain dan
                                        databasenya benar-benar terpisah.
                                    </p>
                                </div>
                                <Button variant="outline" asChild>
                                    <Link href={createStoreHref}>Buat toko pertamamu</Link>
                                </Button>
                            </div>

                            {featuredStores.length > 0 ? (
                                <div className="mt-8 grid gap-6 md:grid-cols-3">
                                    {featuredStores.map((store) => (
                                        <a
                                            key={store.url}
                                            href={store.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="group rounded-xl border border-slate-200 p-6 transition-shadow hover:shadow-md"
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <span className="flex size-11 items-center justify-center rounded-lg bg-slate-900 text-white">
                                                    <Store className="size-5" />
                                                </span>
                                                <Badge variant="secondary">
                                                    {PLAN_LABELS[store.plan] ?? store.plan}
                                                </Badge>
                                            </div>
                                            <h3 className="mt-4 font-semibold group-hover:underline">
                                                {store.name}
                                            </h3>
                                            <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
                                                {store.description ?? 'Toko online di Tokoku.'}
                                            </p>
                                            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-blue-700">
                                                Kunjungi toko
                                                <ExternalLink className="size-3.5" />
                                            </span>
                                        </a>
                                    ))}
                                </div>
                            ) : (
                                <p className="mt-8 rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                                    Belum ada toko yang dibuat. Jadilah yang pertama.
                                </p>
                            )}
                        </div>
                    </section>

                    {/* Pricing */}
                    <section id="harga" className="scroll-mt-20 bg-slate-50">
                        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
                            <div className="max-w-2xl">
                                <h2 className="text-3xl font-bold tracking-tight">
                                    Harga sederhana, mulai dari gratis
                                </h2>
                                <p className="mt-3 text-slate-600">
                                    Mulai dengan Starter, naik kapan pun tokomu tumbuh.
                                </p>
                            </div>

                            <div className="mt-10 grid items-stretch gap-6 md:grid-cols-3">
                                {plans.map((plan) => (
                                    <article
                                        key={plan.id}
                                        className={`relative flex flex-col rounded-2xl border bg-white p-7 ${
                                            plan.featured
                                                ? 'border-blue-600 shadow-lg'
                                                : 'border-slate-200'
                                        }`}
                                    >
                                        {plan.featured && (
                                            <Badge className="absolute -top-3 left-7 border-0 bg-blue-600 text-white">
                                                Paling Populer
                                            </Badge>
                                        )}
                                        <h3 className="font-semibold">{plan.name}</h3>
                                        <p className="mt-1 text-sm text-slate-500">
                                            {plan.description}
                                        </p>
                                        <p className="mt-5">
                                            <span className="text-3xl font-bold">
                                                {plan.price === 0
                                                    ? 'Rp0'
                                                    : formatRupiah(plan.price)}
                                            </span>{' '}
                                            <span className="text-sm text-slate-500">
                                                / {plan.period}
                                            </span>
                                        </p>
                                        <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-600">
                                            {plan.features.map((feature) => (
                                                <li key={feature} className="flex gap-2">
                                                    <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                                                    {feature}
                                                </li>
                                            ))}
                                        </ul>
                                        <Button
                                            className="mt-7 w-full"
                                            variant={plan.featured ? 'default' : 'outline'}
                                            asChild
                                        >
                                            <Link href={createStoreHref}>
                                                Pilih {plan.name}
                                            </Link>
                                        </Button>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* FAQ */}
                    <section className="border-t border-slate-100">
                        <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:py-20">
                            <h2 className="text-3xl font-bold tracking-tight">
                                Pertanyaan yang sering diajukan
                            </h2>
                            <div className="mt-8 space-y-3">
                                {faqs.map((faq) => (
                                    <details
                                        key={faq.question}
                                        className="group rounded-xl border border-slate-200 px-5 py-4"
                                    >
                                        <summary className="cursor-pointer list-none font-medium marker:hidden">
                                            {faq.question}
                                        </summary>
                                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                            {faq.answer}
                                        </p>
                                    </details>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* CTA */}
                    <section className="bg-blue-700">
                        <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-center">
                            <div>
                                <h2 className="text-2xl font-bold text-white sm:text-3xl">
                                    Siap membuka toko onlinemu sendiri?
                                </h2>
                                <p className="mt-2 text-blue-100">
                                    Gratis untuk memulai. Subdomain dan database tokomu dibuat
                                    otomatis dalam hitungan detik.
                                </p>
                            </div>
                            <Button size="lg" variant="secondary" asChild>
                                <Link href={createStoreHref}>
                                    Buat Toko Sekarang
                                    <ArrowRight className="size-4" />
                                </Link>
                            </Button>
                        </div>
                    </section>
                </main>

                <footer className="border-t border-slate-200">
                    <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-slate-500 sm:px-6">
                        <span className="flex items-center gap-2">
                            <Store className="size-4" />
                            © {new Date().getFullYear()} Tokoku — platform toko online
                            multi-tenant.
                        </span>
                        <span>Powered by Laravel Tenancy</span>
                    </div>
                </footer>
            </div>
        </>
    );
}
