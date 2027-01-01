import { Head, Link, router } from '@inertiajs/react';
import {
    Ban,
    CheckCircle2,
    Clock,
    FileText,
    ReceiptText,
    Store,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatRupiah, paymentMethodLabel } from '@/lib/format';
import {
    PAYMENT_STATUS_CLASSES,
    SUBSCRIPTION_STATUS_CLASSES,
    type AdminPayment,
    type StoreSubscriptionSummary,
} from '@/types/store';

type AdminStore = {
    id: string;
    name: string;
    domain: string | null;
    owner_name: string | null;
    owner_email: string | null;
    created_at: string | null;
    subscription: StoreSubscriptionSummary;
};

type Props = {
    stores: AdminStore[];
    recentPayments: AdminPayment[];
    summary: {
        total_stores: number;
        active_stores: number;
        estimated_mrr: number;
        total_revenue: number;
    };
    plan: { name: string; price: number; interval_days: number };
};

export default function SuperAdminStores({
    stores,
    recentPayments,
    summary,
    plan,
}: Props) {
    const [busyId, setBusyId] = useState<string | null>(null);

    const postAction = (
        store: AdminStore,
        action: 'extend' | 'suspend' | 'activate',
    ) => {
        if (busyId !== null) {
            return;
        }

        const confirmMessage =
            action === 'suspend'
                ? `Tangguhkan toko "${store.name}"? Etalase publiknya langsung nonaktif.`
                : action === 'extend'
                  ? `Perpanjang langganan "${store.name}" selama ${plan.interval_days} hari?`
                  : `Aktifkan kembali toko "${store.name}"?`;

        if (!window.confirm(confirmMessage)) {
            return;
        }

        setBusyId(store.id);
        router.post(
            `/admin/stores/${store.id}/${action}`,
            {},
            { onFinish: () => setBusyId(null), preserveScroll: true },
        );
    };

    return (
        <>
            <Head title="Kelola Toko & Langganan — Super Admin" />
            <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                            Panel Super Admin
                        </p>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight">
                            Toko &amp; Langganan
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Paket {plan.name} · {formatRupiah(plan.price)} /{' '}
                            {plan.interval_days} hari · {stores.length} toko
                            terdaftar
                        </p>
                    </div>
                    <Button variant="outline" asChild>
                        <Link href="/admin/payments">
                            <ReceiptText className="size-4" />
                            Semua Riwayat Pembayaran
                        </Link>
                    </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        {
                            label: 'Total Toko',
                            value: String(summary.total_stores),
                        },
                        {
                            label: 'Toko Berbayar Aktif',
                            value: String(summary.active_stores),
                        },
                        {
                            label: 'Estimasi MRR',
                            value: formatRupiah(summary.estimated_mrr),
                        },
                        {
                            label: 'Total Pembayaran Lunas',
                            value: formatRupiah(summary.total_revenue),
                        },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="rounded-xl border border-slate-200 bg-white px-5 py-4"
                        >
                            <p className="text-xs font-medium text-slate-500">
                                {item.label}
                            </p>
                            <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">
                                {item.value}
                            </p>
                        </div>
                    ))}
                </div>

                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <div className="border-b border-slate-100 px-5 py-4">
                        <h2 className="font-semibold text-slate-900">
                            Daftar Toko Tenant
                        </h2>
                    </div>

                    {stores.length === 0 ? (
                        <div className="px-6 py-16 text-center text-sm text-slate-500">
                            Belum ada toko terdaftar.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[820px] text-left text-sm">
                                <thead className="border-b border-slate-100 bg-slate-50 text-xs text-slate-500">
                                    <tr>
                                        <th className="px-5 py-3 font-medium">
                                            Toko
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Pemilik
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Status
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Aktif Sampai
                                        </th>
                                        <th className="px-5 py-3 text-right font-medium">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {stores.map((store) => {
                                        const subscription = store.subscription;
                                        const busy = busyId === store.id;

                                        return (
                                            <tr
                                                key={store.id}
                                                className="align-top"
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="flex items-start gap-2.5">
                                                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                                                            <Store className="size-4" />
                                                        </span>
                                                        <div className="min-w-0">
                                                            <p className="truncate font-medium">
                                                                {store.name}
                                                            </p>
                                                            <p className="truncate text-xs text-slate-500">
                                                                {store.domain ??
                                                                    '-'}
                                                            </p>
                                                            {store.created_at && (
                                                                <p className="mt-0.5 text-xs text-slate-400">
                                                                    Dibuat{' '}
                                                                    {
                                                                        store.created_at
                                                                    }
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <p className="text-sm font-medium">
                                                        {store.owner_name ??
                                                            '-'}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        {store.owner_email ??
                                                            '-'}
                                                    </p>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <Badge
                                                        variant="secondary"
                                                        className={`border-0 ${SUBSCRIPTION_STATUS_CLASSES[subscription.status] ?? 'bg-slate-100 text-slate-700'}`}
                                                    >
                                                        {
                                                            subscription.status_label
                                                        }
                                                    </Badge>
                                                    {subscription.status ===
                                                        'past_due' &&
                                                        subscription.grace_ends_at_label && (
                                                            <p className="mt-1 text-xs text-amber-700">
                                                                Tenggang s.d.{' '}
                                                                {
                                                                    subscription.grace_ends_at_label
                                                                }
                                                            </p>
                                                        )}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <p className="text-sm">
                                                        {subscription.ends_at_label ??
                                                            '-'}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        {subscription.status ===
                                                        'suspended'
                                                            ? 'Etalase nonaktif'
                                                            : subscription.days_left >
                                                                0
                                                              ? `Sisa ${subscription.days_left} hari`
                                                              : 'Sudah lewat'}
                                                    </p>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="flex flex-wrap justify-end gap-2">
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            disabled={busy}
                                                            onClick={() =>
                                                                postAction(
                                                                    store,
                                                                    'extend',
                                                                )
                                                            }
                                                        >
                                                            <Clock className="size-3.5" />
                                                            +30 Hari
                                                        </Button>
                                                        {subscription.status ===
                                                        'suspended' ? (
                                                            <Button
                                                                size="sm"
                                                                disabled={busy}
                                                                onClick={() =>
                                                                    postAction(
                                                                        store,
                                                                        'activate',
                                                                    )
                                                                }
                                                            >
                                                                <CheckCircle2 className="size-3.5" />
                                                                Aktifkan
                                                            </Button>
                                                        ) : (
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                className="border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
                                                                disabled={busy}
                                                                onClick={() =>
                                                                    postAction(
                                                                        store,
                                                                        'suspend',
                                                                    )
                                                                }
                                                            >
                                                                <Ban className="size-3.5" />
                                                                Tangguhkan
                                                            </Button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                {/* Cross-Store Payment & Invoice History */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
                        <div>
                            <h2 className="font-semibold text-slate-900">
                                Riwayat Pembayaran &amp; Invoice Terbaru
                            </h2>
                            <p className="text-xs text-slate-500">
                                Transaksi langganan lintas semua toko tenant
                            </p>
                        </div>
                        <Link
                            href="/admin/payments"
                            className="text-xs font-semibold text-blue-700 hover:underline"
                        >
                            Lihat Semua →
                        </Link>
                    </div>

                    {recentPayments.length === 0 ? (
                        <div className="px-6 py-12 text-center text-sm text-slate-500">
                            Belum ada transaksi pembayaran tercatat.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[780px] text-left text-sm">
                                <thead className="border-b border-slate-100 bg-slate-50 text-xs text-slate-500">
                                    <tr>
                                        <th className="px-5 py-3 font-medium">
                                            No. Invoice
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Toko &amp; Pemilik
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
                                            Invoice
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {recentPayments.map((payment) => (
                                        <tr key={payment.id}>
                                            <td className="px-5 py-3.5 font-mono text-xs text-slate-700">
                                                {payment.order_id}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <p className="font-medium text-slate-900">
                                                    {payment.store_name ?? '-'}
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
                </section>
            </div>
        </>
    );
}
