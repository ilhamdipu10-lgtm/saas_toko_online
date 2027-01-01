import { Head, Link, router } from '@inertiajs/react';
import { FileText, Search, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatRupiah, paymentMethodLabel } from '@/lib/format';
import { cn } from '@/lib/utils';
import { PAYMENT_STATUS_CLASSES, type AdminPayment } from '@/types/store';

type Props = {
    payments: AdminPayment[];
    filters: {
        status: string;
        search: string;
    };
    summary: {
        total_paid_amount: number;
        paid_count: number;
        pending_count: number;
    };
};

const statusOptions = [
    { key: '', label: 'Semua' },
    { key: 'paid', label: 'Lunas' },
    { key: 'pending', label: 'Menunggu' },
    { key: 'expired', label: 'Kedaluwarsa' },
    { key: 'failed', label: 'Gagal' },
];

export default function SuperAdminPayments({
    payments,
    filters,
    summary,
}: Props) {
    const [search, setSearch] = useState(filters.search);

    const applyFilters = (status: string, searchQuery: string) => {
        const params: Record<string, string> = {};
        if (status) {
            params.status = status;
        }
        if (searchQuery.trim()) {
            params.search = searchQuery.trim();
        }
        router.get('/admin/payments', params, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        applyFilters(filters.status, search);
    };

    return (
        <>
            <Head title="Riwayat Pembayaran & Invoice — Super Admin" />
            <div className="space-y-6">
                <div>
                    <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                        Panel Super Admin
                    </p>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight">
                        Riwayat Pembayaran &amp; Invoice
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Pantau seluruh invoice langganan dari semua toko tenant
                        dan cetak detail bukti pembayaran.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
                        <p className="text-xs font-medium text-slate-500">
                            Total Pendapatan Lunas
                        </p>
                        <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">
                            {formatRupiah(summary.total_paid_amount)}
                        </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
                        <p className="text-xs font-medium text-slate-500">
                            Invoice Lunas
                        </p>
                        <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">
                            {summary.paid_count}
                        </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
                        <p className="text-xs font-medium text-slate-500">
                            Menunggu Pembayaran
                        </p>
                        <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">
                            {summary.pending_count}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                        {statusOptions.map((option) => (
                            <button
                                key={option.key || 'all'}
                                type="button"
                                onClick={() => applyFilters(option.key, search)}
                                className={cn(
                                    'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                                    filters.status === option.key
                                        ? 'border-slate-900 bg-slate-900 text-white'
                                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400',
                                )}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>

                    <form
                        onSubmit={submitSearch}
                        className="flex w-full items-center gap-2 sm:w-auto"
                    >
                        <div className="relative flex-1 sm:w-72">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari invoice, toko, atau email…"
                                className="pr-8 pl-9"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch('');
                                        applyFilters(filters.status, '');
                                    }}
                                    aria-label="Reset pencarian"
                                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                                >
                                    <X className="size-4" />
                                </button>
                            )}
                        </div>
                        <Button type="submit" variant="outline">
                            Cari
                        </Button>
                    </form>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                    {payments.length === 0 ? (
                        <div className="px-6 py-16 text-center text-sm text-slate-500">
                            Tidak ada transaksi pembayaran yang sesuai filter.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[820px] text-left text-sm">
                                <thead className="border-b border-slate-100 bg-slate-50 text-xs text-slate-500">
                                    <tr>
                                        <th className="px-5 py-3 font-medium">
                                            No. Invoice
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Toko
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Pemilik
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Nominal
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Metode
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Status
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Tanggal
                                        </th>
                                        <th className="px-5 py-3 text-right font-medium">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {payments.map((payment) => (
                                        <tr key={payment.id}>
                                            <td className="px-5 py-3.5 font-mono text-xs text-slate-700">
                                                {payment.order_id}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <p className="font-medium text-slate-900">
                                                    {payment.store_name ?? '-'}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {payment.store_domain ??
                                                        '-'}
                                                </p>
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <p className="text-slate-800">
                                                    {payment.owner_name ?? '-'}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {payment.owner_email ?? '-'}
                                                </p>
                                            </td>
                                            <td className="px-5 py-3.5 font-medium tabular-nums">
                                                {formatRupiah(payment.amount)}
                                            </td>
                                            <td className="px-5 py-3.5 text-slate-600">
                                                {paymentMethodLabel(
                                                    payment.method,
                                                )}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <Badge
                                                    variant="secondary"
                                                    className={`border-0 ${PAYMENT_STATUS_CLASSES[payment.status] ?? 'bg-slate-100 text-slate-700'}`}
                                                >
                                                    {payment.status_label}
                                                </Badge>
                                            </td>
                                            <td className="px-5 py-3.5 text-xs text-slate-500">
                                                {payment.paid_at_label ??
                                                    payment.created_at_label ??
                                                    '-'}
                                            </td>
                                            <td className="px-5 py-3.5 text-right">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    asChild
                                                >
                                                    <Link
                                                        href={`/admin/payments/${payment.id}/invoice`}
                                                    >
                                                        <FileText className="size-3.5" />
                                                        Invoice
                                                    </Link>
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
