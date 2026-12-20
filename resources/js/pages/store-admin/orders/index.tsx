import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatDate, formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';
import {
    ORDER_STATUS_LABELS,
    type ManagedStore,
    type Paginated,
    type StoreOrder,
} from '@/types/store';

const statusClasses: Record<string, string> = {
    baru: 'bg-amber-100 text-amber-800',
    diproses: 'bg-blue-100 text-blue-800',
    selesai: 'bg-emerald-100 text-emerald-800',
    batal: 'bg-red-100 text-red-800',
};

export default function OrdersIndex() {
    const page = usePage();
    const store = page.props.store as ManagedStore;
    const orders = page.props.orders as Paginated<StoreOrder>;
    const statuses = (page.props.statuses as string[] | undefined) ?? Object.keys(ORDER_STATUS_LABELS);
    const filters = (page.props.filters as { search: string; status: string } | undefined) ?? {
        search: '',
        status: '',
    };

    const [search, setSearch] = useState(filters.search);

    const goTo = (next: { search?: string; status?: string }) => {
        const params: Record<string, string> = {};
        const nextSearch = next.search ?? filters.search;
        const nextStatus = next.status ?? filters.status;
        if (nextSearch.trim()) params.search = nextSearch.trim();
        if (nextStatus) params.status = nextStatus;
        router.get(`/stores/${store.id}/orders`, params, { preserveState: true });
    };

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        goTo({ search });
    };

    return (
        <>
            <Head title="Pesanan — Kelola Toko" />
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Pesanan</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        {orders.total} pesanan masuk ke toko {store.name}
                    </p>
                </div>

                <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter status">
                        <button
                            type="button"
                            onClick={() => goTo({ status: '' })}
                            className={cn(
                                'rounded-full px-3.5 py-1.5 text-sm font-medium',
                                filters.status === ''
                                    ? 'bg-slate-900 text-white'
                                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-slate-300',
                            )}
                        >
                            Semua
                        </button>
                        {statuses.map((status) => (
                            <button
                                key={status}
                                type="button"
                                onClick={() => goTo({ status })}
                                className={cn(
                                    'rounded-full px-3.5 py-1.5 text-sm font-medium',
                                    filters.status === status
                                        ? 'bg-slate-900 text-white'
                                        : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-slate-300',
                                )}
                            >
                                {ORDER_STATUS_LABELS[status] ?? status}
                            </button>
                        ))}
                    </div>

                    <form onSubmit={submitSearch} className="relative max-w-md">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari kode, nama, atau nomor HP…"
                            className="pl-9"
                        />
                    </form>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[680px] text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
                                    <th className="px-5 py-3 font-medium">Kode</th>
                                    <th className="px-4 py-3 font-medium">Pelanggan</th>
                                    <th className="px-4 py-3 font-medium">Total</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 font-medium">Tanggal</th>
                                    <th className="px-4 py-3 text-right font-medium">Detail</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {orders.data.map((order) => (
                                    <tr key={order.id} className="align-middle hover:bg-slate-50">
                                        <td className="px-5 py-3.5 font-medium whitespace-nowrap">
                                            {order.code}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <p className="font-medium">{order.customer_name}</p>
                                            <p className="text-xs text-slate-400">
                                                {order.customer_phone}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3.5 font-medium whitespace-nowrap">
                                            {formatRupiah(order.total_amount)}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <Badge
                                                variant="secondary"
                                                className={`border-0 ${statusClasses[order.status] ?? 'bg-slate-100 text-slate-700'}`}
                                            >
                                                {ORDER_STATUS_LABELS[order.status] ?? order.status}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3.5 whitespace-nowrap text-slate-500">
                                            {formatDate(order.created_at)}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <div className="flex justify-end">
                                                <Button variant="ghost" size="sm" asChild>
                                                    <Link href={`/stores/${store.id}/orders/${order.id}`}>
                                                        Detail
                                                        <ArrowRight className="size-3.5" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {orders.data.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="px-5 py-14 text-center text-slate-500">
                                            Belum ada pesanan dengan filter ini.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {orders.last_page > 1 && (
                        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 px-5 py-3.5">
                            {orders.links.map((link, index) =>
                                link.url ? (
                                    <Link
                                        key={index}
                                        href={link.url}
                                        className={`rounded-md border px-3 py-1.5 text-sm ${
                                            link.active
                                                ? 'border-blue-600 bg-blue-600 text-white'
                                                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                        }`}
                                    >
                                        {link.label}
                                    </Link>
                                ) : (
                                    <span
                                        key={index}
                                        className="rounded-md border border-slate-100 px-3 py-1.5 text-sm text-slate-300"
                                    >
                                        {link.label}
                                    </span>
                                ),
                            )}
                            <span className="ml-auto text-xs text-slate-400">
                                Halaman {orders.current_page} dari {orders.last_page}
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
