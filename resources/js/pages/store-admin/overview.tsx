import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    DollarSign,
    LayoutTemplate,
    Package,
    Plus,
    ShoppingBag,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatRupiah } from '@/lib/format';
import {
    ORDER_STATUS_LABELS,
    type ManagedStore,
    type StoreOrder,
} from '@/types/store';

type LowStockProduct = { id: number; name: string; stock: number };

const statusClasses: Record<string, string> = {
    baru: 'bg-amber-100 text-amber-800',
    diproses: 'bg-blue-100 text-blue-800',
    selesai: 'bg-emerald-100 text-emerald-800',
    batal: 'bg-red-100 text-red-800',
};

export default function Overview() {
    const page = usePage();
    const store = page.props.store as ManagedStore;
    const productsCount = page.props.products_count as number;
    const activeProductsCount = page.props.active_products_count as number;
    const ordersCount = page.props.orders_count as number;
    const newOrdersCount = page.props.new_orders_count as number;
    const revenue = page.props.revenue as number;
    const recentOrders =
        (page.props.recent_orders as StoreOrder[] | undefined) ?? [];
    const lowStock =
        (page.props.low_stock_products as LowStockProduct[] | undefined) ?? [];
    const activeTemplate = page.props.active_template as
        | { key: string; name: string }
        | undefined;

    const stats = [
        {
            label: 'Produk Aktif',
            value: `${activeProductsCount} dari ${productsCount}`,
            icon: Package,
        },
        {
            label: 'Total Pesanan',
            value: String(ordersCount),
            icon: ShoppingBag,
        },
        {
            label: 'Pesanan Baru',
            value: String(newOrdersCount),
            icon: ShoppingBag,
        },
        {
            label: 'Pendapatan (Selesai)',
            value: formatRupiah(revenue),
            icon: DollarSign,
        },
    ];

    return (
        <>
            <Head title={`Kelola ${store.name}`} />
            <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            {store.name}
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Ringkasan toko{' '}
                            <a
                                href={store.url}
                                target="_blank"
                                rel="noreferrer"
                                className="font-medium text-blue-700 hover:underline"
                            >
                                {store.domain}
                            </a>
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button asChild>
                            <Link href={`/stores/${store.id}/products/create`}>
                                <Plus className="size-4" />
                                Tambah Produk
                            </Link>
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href={`/stores/${store.id}/templates`}>
                                <LayoutTemplate className="size-4" />
                                {activeTemplate
                                    ? `Template: ${activeTemplate.name}`
                                    : 'Pilih Template'}
                            </Link>
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href={`/stores/${store.id}/orders`}>
                                Lihat Pesanan
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map((stat) => (
                        <div
                            key={stat.label}
                            className="rounded-xl border border-slate-200 bg-white p-5"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-slate-500">
                                    {stat.label}
                                </p>
                                <stat.icon className="size-4.5 text-slate-400" />
                            </div>
                            <p className="mt-2 text-2xl font-bold">
                                {stat.value}
                            </p>
                        </div>
                    ))}
                </div>

                {lowStock.length > 0 && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
                        <h2 className="flex items-center gap-2 font-semibold text-amber-900">
                            <AlertTriangle className="size-4.5" />
                            Stok menipis
                        </h2>
                        <ul className="mt-3 space-y-1.5 text-sm text-amber-900">
                            {lowStock.map((product) => (
                                <li
                                    key={product.id}
                                    className="flex justify-between gap-3"
                                >
                                    <span className="truncate">
                                        {product.name}
                                    </span>
                                    <span className="shrink-0 font-medium">
                                        Sisa {product.stock}
                                    </span>
                                </li>
                            ))}
                        </ul>
                        <Link
                            href={`/stores/${store.id}/products`}
                            className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-amber-900 underline"
                        >
                            Kelola produk <ArrowRight className="size-3.5" />
                        </Link>
                    </div>
                )}

                <div className="rounded-xl border border-slate-200 bg-white">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                        <h2 className="font-semibold">Pesanan Terbaru</h2>
                        <Link
                            href={`/stores/${store.id}/orders`}
                            className="inline-flex items-center gap-1 text-sm font-medium text-blue-700 hover:underline"
                        >
                            Semua pesanan <ArrowRight className="size-3.5" />
                        </Link>
                    </div>
                    {recentOrders.length === 0 ? (
                        <p className="px-5 py-10 text-center text-sm text-slate-500">
                            Belum ada pesanan masuk. Bagikan link tokomu ke
                            pelanggan ya.
                        </p>
                    ) : (
                        <ul className="divide-y divide-slate-100">
                            {recentOrders.map((order) => (
                                <li key={order.id}>
                                    <Link
                                        href={`/stores/${store.id}/orders/${order.id}`}
                                        className="flex flex-wrap items-center gap-3 px-5 py-3.5 hover:bg-slate-50"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-medium">
                                                {order.code} —{' '}
                                                {order.customer_name}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {order.created_at}
                                            </p>
                                        </div>
                                        <span className="text-sm font-semibold">
                                            {formatRupiah(order.total_amount)}
                                        </span>
                                        <Badge
                                            variant="secondary"
                                            className={`border-0 ${statusClasses[order.status] ?? 'bg-slate-100 text-slate-700'}`}
                                        >
                                            {ORDER_STATUS_LABELS[
                                                order.status
                                            ] ?? order.status}
                                        </Badge>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </>
    );
}
