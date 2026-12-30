import {
    Check,
    LayoutDashboard,
    MessageCircle,
    Minus,
    Plus,
    ShoppingBag,
    Store,
} from 'lucide-react';
import { useState } from 'react';
import { formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';

type StorePreset = {
    id: string;
    label: string;
    storeName: string;
    tagline: string;
    defaultSubdomain: string;
    accentColor: string;
    items: Array<{
        id: string;
        name: string;
        meta: string;
        price: number;
        compareAt?: number;
        badge?: string;
    }>;
};

const storePresets: StorePreset[] = [
    {
        id: 'kopi',
        label: 'Kuliner & Kopi',
        storeName: 'Kopi Senja Roastery',
        tagline: 'Biji kopi sangrai mingguan & kue rumahan',
        defaultSubdomain: 'kopisenja',
        accentColor: '#0F766E',
        items: [
            {
                id: 'robusta',
                name: 'Biji Kopi Robusta 200g',
                meta: 'Stok 42 • Sangrai medium-dark',
                price: 32000,
                compareAt: 38000,
                badge: 'Contoh Promo',
            },
            {
                id: 'sourdough',
                name: 'Roti Sourdough Panggang',
                meta: 'Stok 14 • Matang tiap pagi',
                price: 45000,
                badge: 'Terlaris',
            },
            {
                id: 'coldbrew',
                name: 'Cold Brew Botol 500ml',
                meta: 'Stok 20 • Siap kirim instan',
                price: 28000,
            },
            {
                id: 'teh',
                name: 'Teh Melati Celup 25s',
                meta: 'Stok 60 • Kemasan kaleng',
                price: 14500,
            },
        ],
    },
    {
        id: 'sembako',
        label: 'Sembako',
        storeName: 'Toko Berkah Nusantara',
        tagline: 'Kebutuhan harian segar langsung antar',
        defaultSubdomain: 'tokoberkah',
        accentColor: '#9A3412',
        items: [
            {
                id: 'beras',
                name: 'Beras Premium 5kg',
                meta: 'Stok 18 • Panen baru',
                price: 68500,
                compareAt: 76000,
                badge: 'Promo',
            },
            {
                id: 'susu',
                name: 'Susu UHT Full Cream 1L',
                meta: 'Stok 35 • Kemasan higienis',
                price: 19500,
            },
            {
                id: 'minyak',
                name: 'Minyak Goreng 2L',
                meta: 'Stok 24 • Harga grosir',
                price: 36000,
            },
            {
                id: 'gula',
                name: 'Gula Pasir Kristal 1kg',
                meta: 'Stok 50 • Siap COD sekitar',
                price: 17500,
            },
        ],
    },
    {
        id: 'fesyen',
        label: 'Fesyen Lokal',
        storeName: 'Karsa Studio Apparel',
        tagline: 'Pakaian kasual katun lokal harian',
        defaultSubdomain: 'karsastudio',
        accentColor: '#1E3A8A',
        items: [
            {
                id: 'kaos',
                name: 'Kaos Katun Combed 24s',
                meta: 'Stok 25 • Ukuran M / L / XL',
                price: 115000,
                compareAt: 135000,
                badge: 'Baru',
            },
            {
                id: 'kemeja',
                name: 'Kemeja Linen Lengan Pendek',
                meta: 'Stok 12 • Bahan sejuk',
                price: 189000,
            },
            {
                id: 'totebag',
                name: 'Tote Bag Kanvas Tebal',
                meta: 'Stok 30 • Muat laptop 14"',
                price: 79000,
            },
            {
                id: 'topi',
                name: 'Topi Korduroi Natural',
                meta: 'Stok 19 • Pengait kuningan',
                price: 65000,
            },
        ],
    },
];

type OrderStatus = 'Baru' | 'Diproses' | 'Selesai';

const initialOwnerOrders: Array<{
    code: string;
    customer: string;
    summary: string;
    method: string;
    total: number;
    status: OrderStatus;
}> = [
    {
        code: 'ORD-2048',
        customer: 'Rina Kusuma',
        summary: '2x Biji Kopi Robusta, 1x Roti Sourdough',
        method: 'Transfer + WA',
        total: 109000,
        status: 'Baru',
    },
    {
        code: 'ORD-2047',
        customer: 'Dimas Pratama',
        summary: '1x Beras Premium 5kg',
        method: 'COD',
        total: 68500,
        status: 'Diproses',
    },
    {
        code: 'ORD-2046',
        customer: 'Sari Wulandari',
        summary: '2x Cold Brew Botol 500ml',
        method: 'Transfer Bank',
        total: 56000,
        status: 'Selesai',
    },
];

const nextStatusMap: Record<OrderStatus, OrderStatus> = {
    Baru: 'Diproses',
    Diproses: 'Selesai',
    Selesai: 'Baru',
};

const statusStyles: Record<OrderStatus, string> = {
    Baru: 'border-[#D97706] bg-[#FEF3C7] text-[#92400E] dark:border-[#D97706]/50 dark:bg-[#78350F]/40 dark:text-[#FCD34D]',
    Diproses:
        'border-[#0F766E] bg-[#CCFBF1] text-[#115E59] dark:border-[#14B8A6]/40 dark:bg-[#134E4A]/50 dark:text-[#5EEAD4]',
    Selesai:
        'border-[#15803D] bg-[#DCFCE7] text-[#166534] dark:border-[#22C55E]/40 dark:bg-[#14532D]/50 dark:text-[#86EFAC]',
};

export function HeroInteractivePreview({
    liveSubdomain,
    hasTypedSubdomain = false,
}: {
    liveSubdomain?: string;
    hasTypedSubdomain?: boolean;
}) {
    const [presetIndex, setPresetIndex] = useState(0);
    const [activeTab, setActiveTab] = useState<'storefront' | 'dashboard'>(
        'storefront',
    );
    const [quantities, setQuantities] = useState<Record<string, number>>({
        robusta: 2,
        sourdough: 1,
        beras: 1,
        kaos: 1,
    });
    const [showWaReceipt, setShowWaReceipt] = useState(false);
    const [ownerOrders, setOwnerOrders] = useState(initialOwnerOrders);

    const activePreset = storePresets[presetIndex];
    const displayedSubdomain =
        hasTypedSubdomain && liveSubdomain
            ? liveSubdomain
            : activePreset.defaultSubdomain;

    const adjustQty = (itemId: string, delta: number) => {
        setQuantities((prev) => {
            const next = Math.max(0, (prev[itemId] ?? 0) + delta);
            return { ...prev, [itemId]: next };
        });
    };

    const selectedItems = activePreset.items
        .map((item) => ({
            ...item,
            qty: quantities[item.id] ?? 0,
        }))
        .filter((item) => item.qty > 0);

    const totalItems = selectedItems.reduce((sum, item) => sum + item.qty, 0);
    const totalAmount = selectedItems.reduce(
        (sum, item) => sum + item.price * item.qty,
        0,
    );

    const cycleOrderStatus = (code: string) => {
        setOwnerOrders((prev) =>
            prev.map((order) =>
                order.code === code
                    ? { ...order, status: nextStatusMap[order.status] }
                    : order,
            ),
        );
    };

    return (
        <div className="space-y-3">
            {/* Switcher bar: Storefront vs Owner + 3 UMKM presets */}
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                    className="inline-flex border border-[#D8CFC0] bg-[#FBF8F3] p-0.5 text-xs font-medium dark:border-[#362E27] dark:bg-[#120F0D]"
                    role="tablist"
                    aria-label="Mode pratinjau Tokoku"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'storefront'}
                        onClick={() => setActiveTab('storefront')}
                        className={cn(
                            'inline-flex items-center gap-1.5 px-3 py-1.5 transition-colors',
                            activeTab === 'storefront'
                                ? 'bg-[#181411] text-[#FBF8F3] dark:bg-[#FBF8F3] dark:text-[#181411]'
                                : 'text-[#5C5248] hover:text-[#181411] dark:text-[#B5AAA0] dark:hover:text-[#FBF8F3]',
                        )}
                    >
                        <ShoppingBag className="size-3.5" />
                        Etalase Pembeli
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'dashboard'}
                        onClick={() => setActiveTab('dashboard')}
                        className={cn(
                            'inline-flex items-center gap-1.5 px-3 py-1.5 transition-colors',
                            activeTab === 'dashboard'
                                ? 'bg-[#181411] text-[#FBF8F3] dark:bg-[#FBF8F3] dark:text-[#181411]'
                                : 'text-[#5C5248] hover:text-[#181411] dark:text-[#B5AAA0] dark:hover:text-[#FBF8F3]',
                        )}
                    >
                        <LayoutDashboard className="size-3.5" />
                        Panel Pemilik
                    </button>
                </div>

                <div
                    className="flex flex-wrap items-center gap-1.5"
                    aria-label="Contoh jenis usaha"
                >
                    {storePresets.map((preset, idx) => {
                        const selected = idx === presetIndex;
                        return (
                            <button
                                key={preset.id}
                                type="button"
                                onClick={() => {
                                    setPresetIndex(idx);
                                    setShowWaReceipt(false);
                                }}
                                className={cn(
                                    'inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-medium transition-colors',
                                    selected
                                        ? 'border-[#181411] bg-[#181411] text-[#FBF8F3] dark:border-[#FBF8F3] dark:bg-[#FBF8F3] dark:text-[#181411]'
                                        : 'border-[#D8CFC0] bg-[#FBF8F3] text-[#4E453D] hover:border-[#181411] dark:border-[#362E27] dark:bg-[#120F0D] dark:text-[#B5AAA0] dark:hover:border-[#FBF8F3]',
                                )}
                            >
                                <span
                                    className="size-2 rounded-full"
                                    style={{
                                        backgroundColor: preset.accentColor,
                                    }}
                                />
                                {preset.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Order Ticket / Counter Board */}
            <div className="overflow-hidden rounded-2xl border border-[#D8CFC0] bg-white shadow-[0_24px_48px_-20px_rgba(24,20,17,0.16)] dark:border-[#362E27] dark:bg-[#211C18] dark:shadow-[0_24px_48px_-20px_rgba(0,0,0,0.65)]">
                {/* Colored Store Fascia Header */}
                <div
                    className="flex items-center justify-between gap-3 px-5 py-4 text-white transition-colors duration-300"
                    style={{ backgroundColor: activePreset.accentColor }}
                >
                    <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/25 bg-white/15">
                            <Store className="size-4.5" />
                        </span>
                        <div className="min-w-0">
                            <p className="truncate font-display text-lg leading-tight font-bold">
                                {activePreset.storeName}
                            </p>
                            <p className="truncate text-xs text-white/85">
                                {displayedSubdomain}.saas-toko-online.test
                            </p>
                        </div>
                    </div>
                    <span className="shrink-0 rounded-full border border-white/35 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide">
                        {activeTab === 'storefront' ? 'Buka' : 'Admin Toko'}
                    </span>
                </div>

                {activeTab === 'storefront' ? (
                    <div>
                        <div className="flex items-center justify-between border-b border-dashed border-[#E5DDD0] bg-[#FAF6EE] px-5 py-2.5 text-xs text-[#5C5248] dark:border-[#362E27] dark:bg-[#191512] dark:text-[#B5AAA0]">
                            <span>{activePreset.tagline}</span>
                            <span className="font-semibold text-[#181411] dark:text-[#FBF8F3]">
                                Simulasi interaktif
                            </span>
                        </div>

                        <div className="divide-y divide-dashed divide-[#E5DDD0] px-5 dark:divide-[#362E27]">
                            {activePreset.items.map((item) => {
                                const qty = quantities[item.id] ?? 0;
                                return (
                                    <div
                                        key={item.id}
                                        className="flex items-center justify-between gap-3 py-3.5"
                                    >
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className="truncate text-sm font-semibold text-[#181411] dark:text-[#FBF8F3]">
                                                    {item.name}
                                                </p>
                                                {item.badge && (
                                                    <span className="border border-[#D8CFC0] bg-[#F4EDE2] px-1.5 py-0.5 text-[10px] font-semibold text-[#9A3412] dark:border-[#3D342C] dark:bg-[#2A231E] dark:text-[#FB923C]">
                                                        {item.badge}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mt-0.5 text-xs text-[#6B5F53] dark:text-[#A3988D]">
                                                {item.meta}
                                            </p>
                                        </div>

                                        <div className="flex shrink-0 items-center gap-3">
                                            <div className="text-right tabular-nums">
                                                <p className="font-display text-sm font-bold text-[#9A3412] dark:text-[#FB923C]">
                                                    {formatRupiah(item.price)}
                                                </p>
                                                {item.compareAt && (
                                                    <p className="text-[11px] text-[#8B7F73] line-through">
                                                        {formatRupiah(
                                                            item.compareAt,
                                                        )}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="inline-flex items-center border border-[#D8CFC0] bg-[#FBF8F3] dark:border-[#3D342C] dark:bg-[#171310]">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        adjustQty(item.id, -1)
                                                    }
                                                    aria-label={`Kurangi ${item.name}`}
                                                    className="flex size-7 items-center justify-center text-[#5C5248] transition-colors hover:bg-[#181411] hover:text-white dark:text-[#B5AAA0] dark:hover:bg-[#FBF8F3] dark:hover:text-[#181411]"
                                                >
                                                    <Minus className="size-3" />
                                                </button>
                                                <span className="w-6 text-center text-xs font-semibold text-[#181411] tabular-nums dark:text-[#FBF8F3]">
                                                    {qty}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        adjustQty(item.id, 1)
                                                    }
                                                    aria-label={`Tambah ${item.name}`}
                                                    className="flex size-7 items-center justify-center text-[#5C5248] transition-colors hover:bg-[#181411] hover:text-white dark:text-[#B5AAA0] dark:hover:bg-[#FBF8F3] dark:hover:text-[#181411]"
                                                >
                                                    <Plus className="size-3" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Ticket Footer with Live Total + WA Preview */}
                        <div className="border-t border-[#E5DDD0] bg-[#FAF6EE] px-5 py-4 dark:border-[#362E27] dark:bg-[#191512]">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="tabular-nums">
                                    <p className="text-xs text-[#6B5F53] dark:text-[#A3988D]">
                                        {totalItems} item • Komisi platform{' '}
                                        <span className="font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                                            Rp0
                                        </span>
                                    </p>
                                    <p className="font-display text-lg font-bold text-[#181411] dark:text-[#FBF8F3]">
                                        Total {formatRupiah(totalAmount)}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowWaReceipt((open) => !open)
                                    }
                                    disabled={totalItems === 0}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0D625B] disabled:cursor-not-allowed disabled:opacity-45"
                                >
                                    <MessageCircle className="size-3.5" />
                                    {showWaReceipt
                                        ? 'Tutup Nota WA'
                                        : 'Pratinjau Nota WA'}
                                </button>
                            </div>

                            {showWaReceipt && totalItems > 0 && (
                                <div className="mt-3 rounded-lg border border-dashed border-[#0F766E]/40 bg-white p-3 text-xs leading-relaxed text-[#181411] dark:border-[#14B8A6]/40 dark:bg-[#120F0D] dark:text-[#EAE3D9]">
                                    <p className="font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                                        Ringkasan pesanan otomatis ke WhatsApp:
                                    </p>
                                    <p className="mt-1">
                                        Halo {activePreset.storeName}, saya mau
                                        pesan:{' '}
                                        {selectedItems
                                            .map(
                                                (item) =>
                                                    `${item.qty}x ${item.name}`,
                                            )
                                            .join(', ')}{' '}
                                        (Total {formatRupiah(totalAmount)} —
                                        COD/Transfer).
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div>
                        <div className="grid grid-cols-3 divide-x divide-[#E5DDD0] border-b border-[#E5DDD0] bg-[#FAF6EE] dark:divide-[#362E27] dark:border-[#362E27] dark:bg-[#191512]">
                            <div className="p-3.5 tabular-nums">
                                <p className="text-[11px] text-[#6B5F53] dark:text-[#A3988D]">
                                    Omzet Masuk
                                </p>
                                <p className="mt-0.5 font-display text-base font-bold text-[#181411] dark:text-[#FBF8F3]">
                                    Rp233.500
                                </p>
                            </div>
                            <div className="p-3.5 tabular-nums">
                                <p className="text-[11px] text-[#6B5F53] dark:text-[#A3988D]">
                                    Potongan Komisi
                                </p>
                                <p className="mt-0.5 font-display text-base font-bold text-[#0F766E] dark:text-[#2DD4BF]">
                                    Rp0 (0%)
                                </p>
                            </div>
                            <div className="p-3.5 tabular-nums">
                                <p className="text-[11px] text-[#6B5F53] dark:text-[#A3988D]">
                                    Database Toko
                                </p>
                                <p className="mt-0.5 flex items-center gap-1 font-display text-base font-bold text-[#181411] dark:text-[#FBF8F3]">
                                    <Check className="size-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                                    Terisolasi
                                </p>
                            </div>
                        </div>

                        <div className="divide-y divide-dashed divide-[#E5DDD0] px-5 dark:divide-[#362E27]">
                            {ownerOrders.map((order) => (
                                <div
                                    key={order.code}
                                    className="flex items-center justify-between gap-3 py-3.5"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-[#181411] dark:text-[#FBF8F3]">
                                            {order.customer}{' '}
                                            <span className="font-normal text-[#6B5F53] tabular-nums dark:text-[#A3988D]">
                                                • {order.code}
                                            </span>
                                        </p>
                                        <p className="truncate text-xs text-[#6B5F53] dark:text-[#A3988D]">
                                            {order.summary} ({order.method})
                                        </p>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-2.5">
                                        <span className="font-display text-sm font-bold text-[#181411] tabular-nums dark:text-[#FBF8F3]">
                                            {formatRupiah(order.total)}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                cycleOrderStatus(order.code)
                                            }
                                            title="Klik untuk ubah status pesanan"
                                            className={cn(
                                                'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-opacity hover:opacity-85',
                                                statusStyles[order.status],
                                            )}
                                        >
                                            {order.status}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="border-t border-[#E5DDD0] bg-[#FAF6EE] px-5 py-3 text-xs text-[#5C5248] dark:border-[#362E27] dark:bg-[#191512] dark:text-[#B5AAA0]">
                            Klik badge status pesanan di atas untuk simulasi
                            pembaruan status order.
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
