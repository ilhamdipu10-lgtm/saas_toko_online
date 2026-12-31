export type HeroBannerSlide = {
    id: string;
    badge: string;
    title: string;
    subtitle: string;
    ctaLabel: string;
    href: string;
    surfaceBg: string;
    imageUrl: string;
    priceTag?: string;
};

export type MiniPromoTile = {
    id: string;
    title: string;
    discountLabel: string;
    discountValue: string;
    href: string;
    surfaceBg: string;
    imageUrl: string;
};

export type WideSidePromo = {
    id: string;
    eyebrow: string;
    title: string;
    highlight: string;
    href: string;
    imageUrl: string;
};

export type QuickMenuTile = {
    id: string;
    label: string;
    href: string;
    icon:
        | 'zap'
        | 'tag'
        | 'sparkles'
        | 'flame'
        | 'truck'
        | 'shield'
        | 'gift'
        | 'package';
    accentBg: string;
};

export type TrendingSearchTile = {
    id: string;
    name: string;
    slug?: string;
    countLabel: string;
    imageUrl: string;
};

export type InfoArticleItem = {
    id: string;
    title: string;
    excerpt: string;
    imageUrl: string;
    href: string;
};

export type ValuePillar = {
    id: string;
    title: string;
    description: string;
    icon: 'layers' | 'truck' | 'shield-check' | 'wallet' | 'badge-percent';
};

export const STOREFRONT_HERO_SLIDES: HeroBannerSlide[] = [
    {
        id: 'promo-murah-terus',
        badge: '#SudahPastiMurahnya',
        title: 'Belanja Hemat Setiap Hari Tanpa Ribet',
        subtitle:
            'Produk kebutuhan harian, gadget pintar, perlengkapan dapur, hingga camilan favorit siap dikirim atau pickup langsung.',
        ctaLabel: 'CEK SEKARANG',
        href: '/?promo=1',
        surfaceBg: 'from-[#0D1B2A] via-[#13293D] to-[#005FCC]',
        imageUrl:
            'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=900&auto=format&fit=crop',
        priceTag: 'Diskon Hingga 45%',
    },
    {
        id: 'flash-deal-gadget',
        badge: 'Flash Sale Hari Ini',
        title: 'Upgrade Meja Kerja & Perangkat Pintar',
        subtitle:
            'Lampu meja LED, speaker Bluetooth, dan aksesori harian berkualitas dengan potongan harga langsung.',
        ctaLabel: 'LIHAT PROMO',
        href: '/?category=elektronik-gadget',
        surfaceBg: 'from-[#1E293B] via-[#0F172A] to-[#EB5400]',
        imageUrl:
            'https://images.unsplash.com/photo-1498049794561-7780e7231661?q=80&w=900&auto=format&fit=crop',
        priceTag: 'Mulai Rp 49.500',
    },
    {
        id: 'kebutuhan-rumah-rapi',
        badge: 'Stok Selalu Segar',
        title: 'Perlengkapan Dapur, Sembako & Rumah Rapi',
        subtitle:
            'Pesan langsung lewat keranjang web, bayar COD di tempat atau transfer bank dengan konfirmasi WhatsApp instan.',
        ctaLabel: 'BELANJA SEKARANG',
        href: '/#katalog-rekomendasi',
        surfaceBg: 'from-[#0F172A] via-[#0B5550] to-[#0F766E]',
        imageUrl:
            'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=80&w=900&auto=format&fit=crop',
        priceTag: 'Bisa COD & Pickup',
    },
];

export const STOREFRONT_MINI_PROMOS: MiniPromoTile[] = [
    {
        id: 'mini-1',
        title: 'Beras & Sembako Pilihan',
        discountLabel: 'Diskon',
        discountValue: '16%',
        href: '/?category=sembako',
        surfaceBg: 'bg-[#EEF2F7] dark:bg-[#1A212E]',
        imageUrl:
            'https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=400&auto=format&fit=crop',
    },
    {
        id: 'mini-2',
        title: 'Audio & Gadget Harian',
        discountLabel: 'Diskon',
        discountValue: '39%',
        href: '/?category=elektronik-gadget',
        surfaceBg: 'bg-[#1F242D] text-white dark:bg-[#131720]',
        imageUrl:
            'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?q=80&w=400&auto=format&fit=crop',
    },
];

export const STOREFRONT_WIDE_SIDE_PROMO: WideSidePromo = {
    id: 'wide-side-1',
    eyebrow: 'Produk Pilihan, Harga Lebih Hemat',
    title: 'Koleksi Rumah & Dapur',
    highlight: 'Hemat s/d 44%',
    href: '/?promo=1',
    imageUrl:
        'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?q=80&w=500&auto=format&fit=crop',
};

export const STOREFRONT_QUICK_TILES: QuickMenuTile[] = [
    {
        id: 'qt-flash',
        label: 'Flash Sale Harian',
        href: '/?promo=1',
        icon: 'zap',
        accentBg: 'bg-[#FFF1F2] text-[#E11D48] dark:bg-[#2E1318]',
    },
    {
        id: 'qt-promo',
        label: 'Harga Coret Murah',
        href: '/?promo=1',
        icon: 'tag',
        accentBg: 'bg-[#FFF5EB] text-[#EB5400] dark:bg-[#2B180C]',
    },
    {
        id: 'qt-viral',
        label: 'Lagi Viral di Toko',
        href: '/#produk-viral',
        icon: 'flame',
        accentBg: 'bg-[#FEF2F2] text-[#DC2626] dark:bg-[#2A1414]',
    },
    {
        id: 'qt-new',
        label: 'Just Arrived',
        href: '/#katalog-rekomendasi',
        icon: 'sparkles',
        accentBg: 'bg-[#EBF4FF] text-[#0077FF] dark:bg-[#102038]',
    },
    {
        id: 'qt-cod',
        label: 'Bisa Bayar COD',
        href: '/#keunggulan-toko',
        icon: 'truck',
        accentBg: 'bg-[#ECFDF5] text-[#059669] dark:bg-[#0D261D]',
    },
    {
        id: 'qt-original',
        label: '100% Terjamin',
        href: '/#keunggulan-toko',
        icon: 'shield',
        accentBg: 'bg-[#EFF6FF] text-[#2563EB] dark:bg-[#111E33]',
    },
    {
        id: 'qt-hemat',
        label: 'Paket Kebutuhan',
        href: '/?category=sembako',
        icon: 'gift',
        accentBg: 'bg-[#FFFBEB] text-[#D97706] dark:bg-[#2B2009]',
    },
    {
        id: 'qt-semua',
        label: 'Semua Katalog',
        href: '/#katalog-rekomendasi',
        icon: 'package',
        accentBg: 'bg-[#F1F5F9] text-[#334155] dark:bg-[#1E2530]',
    },
];

export const STOREFRONT_TRENDING_SEARCHES: TrendingSearchTile[] = [
    {
        id: 'tr-1',
        name: 'Beras Cap Melati',
        slug: 'sembako',
        countLabel: '4 Produk',
        imageUrl:
            'https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=300&auto=format&fit=crop',
    },
    {
        id: 'tr-2',
        name: 'Lampu Meja LED',
        slug: 'elektronik-gadget',
        countLabel: '3 Produk',
        imageUrl:
            'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?q=80&w=300&auto=format&fit=crop',
    },
    {
        id: 'tr-3',
        name: 'Speaker Bluetooth',
        slug: 'elektronik-gadget',
        countLabel: '3 Produk',
        imageUrl:
            'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?q=80&w=300&auto=format&fit=crop',
    },
    {
        id: 'tr-4',
        name: 'Timbangan Digital',
        slug: 'perlengkapan-rumah',
        countLabel: '3 Produk',
        imageUrl:
            'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?q=80&w=300&auto=format&fit=crop',
    },
    {
        id: 'tr-5',
        name: 'TWS Wireless',
        slug: 'elektronik-gadget',
        countLabel: 'Diskon 38%',
        imageUrl:
            'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=300&auto=format&fit=crop',
    },
    {
        id: 'tr-6',
        name: 'Minyak Goreng 2L',
        slug: 'sembako',
        countLabel: 'Stok Segar',
        imageUrl:
            'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?q=80&w=300&auto=format&fit=crop',
    },
    {
        id: 'tr-7',
        name: 'Humidifier Kayu',
        slug: 'perlengkapan-rumah',
        countLabel: 'Baru Masuk',
        imageUrl:
            'https://images.unsplash.com/photo-1602928321679-560bb453f190?q=80&w=300&auto=format&fit=crop',
    },
    {
        id: 'tr-8',
        name: 'Blender Portable',
        slug: 'perlengkapan-rumah',
        countLabel: 'Flash Sale',
        imageUrl:
            'https://images.unsplash.com/photo-1570222094114-d054a817e56b?q=80&w=300&auto=format&fit=crop',
    },
    {
        id: 'tr-9',
        name: 'Kopi Robusta',
        slug: 'minuman',
        countLabel: '3 Produk',
        imageUrl:
            'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=300&auto=format&fit=crop',
    },
    {
        id: 'tr-10',
        name: 'Kacang Mete',
        slug: 'camilan',
        countLabel: '2 Produk',
        imageUrl:
            'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?q=80&w=300&auto=format&fit=crop',
    },
];

export const STOREFRONT_VIRAL_CAPTIONS: string[] = [
    'Lampu Meja Minimalis Banyak Fitur',
    'Speaker Bass Jernih Lampu RGB',
    'Timbangan Presisi Untuk Dapur & Kopi',
    'Blender Kapsul Praktis Bawa Kerja',
    'Humidifier Ruangan Tetap Segar',
    'Beras Pulen Langsung Dari Petani',
];

export const STOREFRONT_INFO_ARTICLES: InfoArticleItem[] = [
    {
        id: 'info-1',
        title: 'Cara Belanja Praktis Bayar COD & Transfer Bank',
        excerpt:
            'Pilih produk ke keranjang, isi alamat lengkap, lalu konfirmasi pesanan langsung ke WhatsApp admin toko.',
        imageUrl:
            'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?q=80&w=600&auto=format&fit=crop',
        href: '/cart',
    },
    {
        id: 'info-2',
        title: '5 Rekomendasi Perlengkapan Meja Kerja Hemat Daya',
        excerpt:
            'Mulai dari lampu meja LED lipat hingga speaker Bluetooth mini yang bikin sudut kerja lebih nyaman.',
        imageUrl:
            'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?q=80&w=600&auto=format&fit=crop',
        href: '/?category=elektronik-gadget',
    },
    {
        id: 'info-3',
        title: 'Stok Sembako Segar Harian untuk Kebutuhan Keluarga',
        excerpt:
            'Beras pulen, minyak goreng 2L, telur ayam negeri, hingga buah segar dikirim aman hari yang sama.',
        imageUrl:
            'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=600&auto=format&fit=crop',
        href: '/?category=sembako',
    },
    {
        id: 'info-4',
        title: 'Panduan Menyimpan Kopi Bubuk Agar Aroma Tetap Awet',
        excerpt:
            'Gunakan wadah kedap udara jauh dari sinar matahari langsung dan timbang takaran seduh secara konsisten.',
        imageUrl:
            'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=600&auto=format&fit=crop',
        href: '/?category=minuman',
    },
    {
        id: 'info-5',
        title: 'Ambil Langsung di Toko atau Pesan Antar Sekota',
        excerpt:
            'Checkout lebih fleksibel tanpa antre — pesan lewat web lebih dulu agar barang langsung kami siapkan.',
        imageUrl:
            'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=600&auto=format&fit=crop',
        href: '/#keunggulan-toko',
    },
];

export const STOREFRONT_VALUE_PILLARS: ValuePillar[] = [
    {
        id: 'vp-lengkap',
        title: 'Produk Terlengkap',
        description: 'Produk pilihan lengkap dan fungsional',
        icon: 'layers',
    },
    {
        id: 'vp-cepat',
        title: 'Pengiriman Tercepat',
        description: 'COD, Pickup toko, dan antar cepat tersedia',
        icon: 'truck',
    },
    {
        id: 'vp-terjamin',
        title: 'Produk Terjamin',
        description: 'Kualitas stok diperiksa sebelum dikirim',
        icon: 'shield-check',
    },
    {
        id: 'vp-grosir',
        title: 'Bisa Pesan Grosir',
        description: 'Dapatkan harga hemat untuk pembelian rutin',
        icon: 'wallet',
    },
    {
        id: 'vp-murah',
        title: 'Harga Termurah',
        description: 'Hemat langsung tanpa biaya perantara',
        icon: 'badge-percent',
    },
];

export const STOREFRONT_OPERATIONAL_INFO = {
    onlineHours: [
        { day: 'Senin - Jumat', time: '09:00 - 20:00 WIB' },
        { day: 'Sabtu - Minggu', time: '09:00 - 15:00 WIB' },
        { day: 'Hari Besar', time: 'Libur / Info WhatsApp' },
    ],
    pickupHours: [
        { day: 'Senin - Jumat', time: '07:00 - 20:00 WIB' },
        { day: 'Sabtu - Minggu', time: '08:00 - 20:00 WIB' },
    ],
};
