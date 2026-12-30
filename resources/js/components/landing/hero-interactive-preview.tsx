import {
    Check,
    LayoutDashboard,
    MessageCircle,
    Package,
    ShoppingBag,
    ShoppingCart,
    Sparkles,
    Store,
    TrendingUp,
} from 'lucide-react';
import { useState } from 'react';
import { ProductImage } from '@/components/storefront/product-image';
import { Badge } from '@/components/ui/badge';
import { formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';

type ThemePreset = {
    id: string;
    label: string;
    color: string;
    softBg: string;
    storeName: string;
    tagline: string;
    subdomain: string;
};

const themePresets: ThemePreset[] = [
    {
        id: 'emerald',
        label: 'Zamrud',
        color: '#047857',
        softBg: 'bg-emerald-50 text-emerald-700',
        storeName: 'Toko Berkah Nusantara',
        tagline: 'Sembako & hasil bumi segar setiap hari',
        subdomain: 'berkah.tokoku.id',
    },
    {
        id: 'indigo',
        label: 'Indigo',
        color: '#4338CA',
        softBg: 'bg-indigo-50 text-indigo-700',
        storeName: 'Karsa Studio Apparel',
        tagline: 'Koleksi kasual lokal berkualitas premium',
        subdomain: 'karsa.tokoku.id',
    },
    {
        id: 'amber',
        label: 'Kopi',
        color: '#B45309',
        softBg: 'bg-amber-50 text-amber-800',
        storeName: 'Kopi Senja Roastery',
        tagline: 'Biji kopi nusantara sangrai mingguan',
        subdomain: 'kopisenja.tokoku.id',
    },
    {
        id: 'rose',
        label: 'Mawar',
        color: '#BE123C',
        softBg: 'bg-rose-50 text-rose-700',
        storeName: 'Dapur Kue Laris',
        tagline: 'Kue rumahan hangat langsung dari oven',
        subdomain: 'dapurkue.tokoku.id',
    },
];

const previewProducts = [
    {
        id: 1,
        name: 'Beras Premium 5kg',
        price: 68500,
        compareAt: 76000,
        badge: 'Terlaris',
        image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=600&auto=format&fit=crop',
    },
    {
        id: 2,
        name: 'Kopi Robusta 200g',
        price: 32000,
        compareAt: 38000,
        badge: 'Hemat 16%',
        image: 'https://images.unsplash.com/photo-1447933601403-0c6688d55076?q=80&w=600&auto=format&fit=crop',
    },
    {
        id: 3,
        name: 'Susu UHT Full Cream',
        price: 19500,
        compareAt: null,
        badge: null,
        image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?q=80&w=600&auto=format&fit=crop',
    },
    {
        id: 4,
        name: 'Teh Melati Celup',
        price: 14500,
        compareAt: null,
        badge: 'Baru',
        image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?q=80&w=600&auto=format&fit=crop',
    },
];

const previewOrders = [
    {
        code: 'ORD-2048',
        customer: 'Rina Kusuma',
        total: 137000,
        method: 'Transfer + WA',
        status: 'Baru',
        statusClass:
            'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
    },
    {
        code: 'ORD-2047',
        customer: 'Dimas Pratama',
        total: 68500,
        method: 'COD',
        status: 'Diproses',
        statusClass:
            'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300',
    },
    {
        code: 'ORD-2046',
        customer: 'Sari Wulandari',
        total: 96000,
        method: 'Transfer Bank',
        status: 'Selesai',
        statusClass:
            'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
    },
];

export function HeroInteractivePreview() {
    const [activeTheme, setActiveTheme] = useState<ThemePreset>(
        themePresets[0],
    );
    const [activeTab, setActiveTab] = useState<'storefront' | 'dashboard'>(
        'storefront',
    );
    const [cartItems, setCartItems] = useState<number[]>([1]);

    const toggleCart = (productId: number) => {
        setCartItems((prev) =>
            prev.includes(productId)
                ? prev.filter((id) => id !== productId)
                : [...prev, productId],
        );
    };

    return (
        <div className="relative">
            {/* Soft ambient glow behind mockup */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 -z-10 rounded-3xl opacity-25 blur-2xl transition-colors duration-500"
                style={{ backgroundColor: activeTheme.color }}
            />

            {/* Interactive Controls Bar above mockup */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
                <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 text-xs font-medium dark:bg-slate-800">
                    <button
                        type="button"
                        onClick={() => setActiveTab('storefront')}
                        className={cn(
                            'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-all',
                            activeTab === 'storefront'
                                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white'
                                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white',
                        )}
                    >
                        <ShoppingBag className="size-3.5" />
                        Etalase Pembeli
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('dashboard')}
                        className={cn(
                            'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-all',
                            activeTab === 'dashboard'
                                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white'
                                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white',
                        )}
                    >
                        <LayoutDashboard className="size-3.5" />
                        Panel Pemilik
                    </button>
                </div>

                <div className="flex items-center gap-1.5">
                    <span className="hidden text-[11px] font-medium text-slate-500 sm:inline dark:text-slate-400">
                        Tema:
                    </span>
                    {themePresets.map((preset) => {
                        const selected = preset.id === activeTheme.id;
                        return (
                            <button
                                key={preset.id}
                                type="button"
                                onClick={() => setActiveTheme(preset)}
                                title={`Tema ${preset.label}`}
                                aria-label={`Pilih tema warna ${preset.label}`}
                                className={cn(
                                    'flex size-6 items-center justify-center rounded-full transition-transform',
                                    selected
                                        ? 'scale-110 ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900'
                                        : 'opacity-80 hover:opacity-100',
                                )}
                                style={{ backgroundColor: preset.color }}
                            >
                                {selected && (
                                    <Check className="size-3 text-white" />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Browser Window Frame */}
            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xl shadow-slate-900/10 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/50">
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/90 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-950/80">
                    <div className="flex items-center gap-1.5">
                        <span className="size-2.5 rounded-full bg-rose-400" />
                        <span className="size-2.5 rounded-full bg-amber-400" />
                        <span className="size-2.5 rounded-full bg-emerald-400" />
                    </div>
                    <div className="flex min-w-0 flex-1 items-center justify-center">
                        <span className="truncate rounded-md border border-slate-200/80 bg-white px-3 py-1 text-[11px] font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                            {activeTab === 'storefront'
                                ? `https://${activeTheme.subdomain}`
                                : `tokoku.id/stores/${activeTheme.id}/orders`}
                        </span>
                    </div>
                    <span className="hidden text-[11px] font-medium text-emerald-700 sm:inline dark:text-emerald-400">
                        SSL Aktif
                    </span>
                </div>

                {activeTab === 'storefront' ? (
                    <div className="bg-white p-4 sm:p-5 dark:bg-slate-900">
                        {/* Store Header */}
                        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                            <div className="flex min-w-0 items-center gap-2.5">
                                <span
                                    className="flex size-9 shrink-0 items-center justify-center rounded-xl text-white transition-colors duration-300"
                                    style={{
                                        backgroundColor: activeTheme.color,
                                    }}
                                >
                                    <Store className="size-4.5" />
                                </span>
                                <div className="min-w-0 leading-tight">
                                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                                        {activeTheme.storeName}
                                    </p>
                                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                        {activeTheme.tagline}
                                    </p>
                                </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                                <span
                                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-white transition-colors duration-300"
                                    style={{
                                        backgroundColor: activeTheme.color,
                                    }}
                                >
                                    <ShoppingCart className="size-3.5" />
                                    {cartItems.length}
                                </span>
                            </div>
                        </div>

                        {/* Interactive Product Grid */}
                        <div className="mt-4 grid grid-cols-2 gap-3">
                            {previewProducts.map((product) => {
                                const inCart = cartItems.includes(product.id);
                                return (
                                    <div
                                        key={product.id}
                                        className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white transition-all hover:border-slate-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-950/70 dark:hover:border-slate-700"
                                    >
                                        <div className="relative">
                                            <ProductImage
                                                src={product.image}
                                                alt={product.name}
                                                className="aspect-[4/3] w-full object-cover"
                                            />
                                            {product.badge && (
                                                <span
                                                    className="absolute top-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-semibold text-white shadow-xs"
                                                    style={{
                                                        backgroundColor:
                                                            activeTheme.color,
                                                    }}
                                                >
                                                    {product.badge}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex flex-1 flex-col justify-between p-2.5">
                                            <div>
                                                <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                    {product.name}
                                                </p>
                                                <div className="mt-0.5 flex items-baseline gap-1.5">
                                                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                                                        {formatRupiah(
                                                            product.price,
                                                        )}
                                                    </span>
                                                    {product.compareAt && (
                                                        <span className="text-[10px] text-slate-400 line-through dark:text-slate-500">
                                                            {formatRupiah(
                                                                product.compareAt,
                                                            )}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    toggleCart(product.id)
                                                }
                                                className={cn(
                                                    'mt-2 flex w-full items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-all',
                                                    inCart
                                                        ? 'bg-slate-900 text-white dark:bg-indigo-600'
                                                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700',
                                                )}
                                            >
                                                {inCart ? (
                                                    <>
                                                        <Check className="size-3" />
                                                        Di Keranjang
                                                    </>
                                                ) : (
                                                    '+ Tambah'
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Bottom Interactive Bar */}
                        <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-950/70">
                            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                                <MessageCircle className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                                Tombol WhatsApp & Checkout siap pakai
                            </span>
                            <span
                                className="font-semibold"
                                style={{ color: activeTheme.color }}
                            >
                                Coba klik produk ↑
                            </span>
                        </div>
                    </div>
                ) : (
                    <div className="bg-slate-50/70 p-4 sm:p-5 dark:bg-slate-900">
                        {/* Owner Dashboard Header */}
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                    Ringkasan Toko • {activeTheme.storeName}
                                </p>
                                <p className="text-base font-bold text-slate-900 dark:text-white">
                                    Dashboard Pemilik
                                </p>
                            </div>
                            <Badge className="border-0 bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                                <Sparkles className="mr-1 size-3" />
                                Toko Online Aktif
                            </Badge>
                        </div>

                        {/* Mini KPIs */}
                        <div className="mt-4 grid grid-cols-3 gap-2.5">
                            <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/70">
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                    Omzet Hari Ini
                                </p>
                                <p className="mt-1 text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                                    Rp1,84 jt
                                </p>
                                <p className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                                    <TrendingUp className="size-3" />
                                    +24%
                                </p>
                            </div>
                            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-500/30 dark:bg-amber-500/10">
                                <p className="text-[11px] text-amber-800 dark:text-amber-300">
                                    Pesanan Baru
                                </p>
                                <p className="mt-1 text-sm font-bold text-amber-950 sm:text-base dark:text-amber-200">
                                    5 Order
                                </p>
                                <p className="mt-0.5 text-[10px] text-amber-700 dark:text-amber-400">
                                    Siap diproses
                                </p>
                            </div>
                            <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/70">
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                    Produk Aktif
                                </p>
                                <p className="mt-1 text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                                    28 Item
                                </p>
                                <p className="mt-0.5 flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                                    <Package className="size-3" />
                                    Stok aman
                                </p>
                            </div>
                        </div>

                        {/* Recent Orders List */}
                        <div className="mt-4 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950/70">
                            <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-2.5 dark:border-slate-800">
                                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                                    Pesanan Masuk Terbaru
                                </span>
                                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                    Real-time
                                </span>
                            </div>
                            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                {previewOrders.map((order) => (
                                    <div
                                        key={order.code}
                                        className="flex items-center justify-between gap-2 px-3.5 py-2.5"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                {order.customer}
                                            </p>
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                                {order.code} • {order.method}
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-2.5">
                                            <span className="text-xs font-bold text-slate-900 dark:text-white">
                                                {formatRupiah(order.total)}
                                            </span>
                                            <span
                                                className={cn(
                                                    'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                                                    order.statusClass,
                                                )}
                                            >
                                                {order.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Floating Live Notification Pill */}
            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 shadow-lg shadow-slate-900/5 sm:absolute sm:-bottom-5 sm:-left-5 sm:mt-0 sm:max-w-xs dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/40">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400">
                    <MessageCircle className="size-4" />
                </span>
                <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                        Order baru masuk via Web & WhatsApp
                    </p>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        0% komisi transaksi • Database terisolasi
                    </p>
                </div>
            </div>
        </div>
    );
}
