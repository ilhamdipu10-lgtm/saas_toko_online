import { Head, router } from '@inertiajs/react';
import {
    AlertTriangle,
    CalendarClock,
    CheckCircle2,
    CreditCard,
    ExternalLink,
    Info,
    RefreshCw,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatRupiah } from '@/lib/format';
import {
    SUBSCRIPTION_STATUS_CLASSES,
    type ManagedStore,
    type StorePayment,
    type StoreSubscriptionSummary,
} from '@/types/store';

type Props = {
    store: ManagedStore;
    subscription: StoreSubscriptionSummary;
    plan: {
        code: string;
        name: string;
        price: number;
        currency: string;
        interval_days: number;
        trial_days: number;
        grace_days: number;
    };
    payments: StorePayment[];
    pendingPayment: {
        order_id: string;
        redirect_url: string | null;
        expires_at: string | null;
    } | null;
    dokuConfigured: boolean;
};

const paymentStatusClasses: Record<string, string> = {
    paid: 'bg-emerald-100 text-emerald-800',
    pending: 'bg-amber-100 text-amber-800',
    failed: 'bg-red-100 text-red-800',
    expired: 'bg-slate-100 text-slate-700',
};

function paymentMethodLabel(method: string | null): string {
    if (!method) {
        return '-';
    }

    const labels: Record<string, string> = {
        qris: 'QRIS',
        va: 'Virtual Account',
        ewallet: 'E-Wallet',
        bank_transfer: 'Transfer Bank',
        bca: 'VA BCA',
        bni: 'VA BNI',
        bri: 'VA BRI',
        mandiri: 'VA Mandiri',
        permata: 'VA Permata',
        cimb: 'VA CIMB Niaga',
        gopay: 'GoPay',
        shopeepay: 'ShopeePay',
        ovo: 'OVO',
        dana: 'DANA',
        credit_card: 'Kartu Kredit',
        cstore: 'Gerai Retail',
        virtual_account_bca: 'VA BCA',
        virtual_account_bri: 'VA BRI',
        virtual_account_bni: 'VA BNI',
        virtual_account_bank_mandiri: 'VA Mandiri',
        virtual_account_bank_permata: 'VA Permata',
        virtual_account_bank_cimb: 'VA CIMB Niaga',
        virtual_account_doku: 'VA DOKU',
        emoney_ovo: 'OVO',
        emoney_dana: 'DANA',
        emoney_shopee_pay: 'ShopeePay',
        emoney_shopeepay: 'ShopeePay',
        emoney_linkaja: 'LinkAja',
        emoney_doku: 'DOKU Wallet',
        online_to_offline_alfa: 'Alfamart/Alfa Group',
        online_to_offline_indomaret: 'Indomaret',
        jenius_pay: 'Jenius Pay',
    };

    return labels[method] ?? method.replaceAll('_', ' ');
}

function statusDescription(
    subscription: StoreSubscriptionSummary,
    graceDays: number,
): string {
    switch (subscription.status) {
        case 'trialing':
            return `Masa trial kamu tersisa ${subscription.days_left} hari. Setelah trial berakhir, etalase tetap aktif selama masa tenggang ${graceDays} hari sebelum ditangguhkan.`;
        case 'active':
            return `Langganan aktif sampai ${subscription.ends_at_label ?? '-'}. Perpanjang kapan saja untuk menambah 30 hari dari masa aktif terakhir.`;
        case 'past_due':
            return `Masa aktif sudah lewat. Etalase masih bisa diakses sampai ${subscription.grace_ends_at_label ?? '-'} (masa tenggang ${graceDays} hari). Segera selesaikan pembayaran agar toko tidak ditangguhkan.`;
        case 'suspended':
            return 'Etalase publik sedang dinonaktifkan karena langganan ditangguhkan. Selesaikan pembayaran untuk mengaktifkannya kembali.';
        case 'cancelled':
            return 'Langganan dibatalkan. Etalase tidak dapat diakses publik.';
    }
}

export default function Billing({
    store,
    subscription,
    plan,
    payments,
    pendingPayment,
    dokuConfigured,
}: Props) {
    const [processing, setProcessing] = useState(false);
    const [syncing, setSyncing] = useState(false);
    const isBlocked = !subscription.is_accessible;

    const startCheckout = () => {
        if (processing) {
            return;
        }

        if (pendingPayment?.redirect_url) {
            window.location.href = pendingPayment.redirect_url;
            return;
        }

        setProcessing(true);
        router.post(
            `/stores/${store.id}/billing/checkout`,
            {},
            { onFinish: () => setProcessing(false) },
        );
    };

    const checkPaymentStatus = () => {
        if (syncing) {
            return;
        }

        setSyncing(true);
        router.post(
            `/stores/${store.id}/billing/sync`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setSyncing(false),
            },
        );
    };

    return (
        <>
            <Head title={`Langganan ${store.name}`} />
            <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Langganan Toko
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Paket Standar untuk {store.name} ·{' '}
                            {formatRupiah(plan.price)} / {plan.interval_days}{' '}
                            hari
                        </p>
                    </div>
                    <Badge
                        variant="secondary"
                        className={`border-0 px-3 py-1 text-xs font-semibold ${SUBSCRIPTION_STATUS_CLASSES[subscription.status] ?? 'bg-slate-100 text-slate-700'}`}
                    >
                        {subscription.status_label}
                    </Badge>
                </div>

                {isBlocked && (
                    <div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
                        <AlertTriangle className="mt-0.5 size-5 shrink-0" />
                        <div>
                            <p className="font-semibold">
                                Etalase publik sedang nonaktif
                            </p>
                            <p className="mt-1 text-red-800">
                                {statusDescription(
                                    subscription,
                                    plan.grace_days,
                                )}
                            </p>
                        </div>
                    </div>
                )}

                {subscription.status === 'past_due' && (
                    <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                        <AlertTriangle className="mt-0.5 size-5 shrink-0" />
                        <div>
                            <p className="font-semibold">Pembayaran tertunda</p>
                            <p className="mt-1 text-amber-800">
                                {statusDescription(
                                    subscription,
                                    plan.grace_days,
                                )}
                            </p>
                        </div>
                    </div>
                )}

                <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
                    <section className="rounded-xl border border-slate-200 bg-white p-5">
                        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                            <CalendarClock className="size-4.5 text-slate-400" />
                            Status Masa Aktif
                        </div>
                        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div>
                                <dt className="text-xs text-slate-500">
                                    Masa aktif berakhir
                                </dt>
                                <dd className="mt-1 text-base font-semibold">
                                    {subscription.ends_at_label ?? '-'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-slate-500">
                                    {subscription.status === 'trialing'
                                        ? 'Sisa masa trial'
                                        : 'Sisa masa aktif'}
                                </dt>
                                <dd className="mt-1 text-base font-semibold">
                                    {subscription.days_left > 0
                                        ? `${subscription.days_left} hari`
                                        : 'Habis'}
                                </dd>
                            </div>
                            {subscription.status === 'past_due' && (
                                <div className="sm:col-span-2">
                                    <dt className="text-xs text-slate-500">
                                        Batas masa tenggang
                                    </dt>
                                    <dd className="mt-1 text-base font-semibold text-amber-800">
                                        {subscription.grace_ends_at_label ??
                                            '-'}
                                    </dd>
                                </div>
                            )}
                        </dl>
                        <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm leading-relaxed text-slate-600">
                            {statusDescription(subscription, plan.grace_days)}
                        </p>
                    </section>

                    <section className="rounded-xl border border-slate-200 bg-white p-5">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                                    Paket
                                </p>
                                <h2 className="mt-1 text-lg font-bold">
                                    Standar
                                </h2>
                            </div>
                            <div className="text-right">
                                <p className="text-2xl font-bold tabular-nums">
                                    {formatRupiah(plan.price)}
                                </p>
                                <p className="text-xs text-slate-500">
                                    per {plan.interval_days} hari
                                </p>
                            </div>
                        </div>

                        <ul className="mt-4 space-y-2 text-sm text-slate-600">
                            {[
                                'Etalase publik di subdomain toko',
                                'Produk, kategori, pesanan, dan checkout tanpa batas',
                                'Database terpisah tiap toko',
                                '0% komisi penjualan',
                            ].map((feature) => (
                                <li
                                    key={feature}
                                    className="flex items-start gap-2"
                                >
                                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                                    <span>{feature}</span>
                                </li>
                            ))}
                        </ul>

                        <Button
                            className="mt-5 w-full"
                            size="lg"
                            onClick={startCheckout}
                            disabled={!dokuConfigured || processing}
                        >
                            <CreditCard className="size-4" />
                            {processing
                                ? 'Menyiapkan pembayaran…'
                                : pendingPayment?.redirect_url
                                  ? 'Lanjutkan Pembayaran'
                                  : subscription.status === 'active'
                                    ? 'Perpanjang 30 Hari'
                                    : 'Bayar Sekarang'}
                        </Button>

                        {pendingPayment?.redirect_url && dokuConfigured && (
                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                                <a
                                    href={pendingPayment.redirect_url}
                                    className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline"
                                >
                                    Buka halaman pembayaran DOKU
                                    <ExternalLink className="size-3.5" />
                                </a>
                                <button
                                    type="button"
                                    onClick={checkPaymentStatus}
                                    disabled={syncing}
                                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-slate-900 disabled:opacity-50"
                                >
                                    <RefreshCw
                                        className={`size-3.5 ${syncing ? 'animate-spin' : ''}`}
                                    />
                                    {syncing
                                        ? 'Memeriksa…'
                                        : 'Periksa Status Pembayaran'}
                                </button>
                            </div>
                        )}

                        {!dokuConfigured && (
                            <div className="mt-4 flex gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                                <Info className="mt-0.5 size-4 shrink-0" />
                                <span>
                                    Payment gateway belum dikonfigurasi. Isi{' '}
                                    <code>DOKU_CLIENT_ID</code> dan{' '}
                                    <code>DOKU_SECRET_KEY</code> di{' '}
                                    <code>.env</code> (mode sandbox:{' '}
                                    <code>DOKU_IS_PRODUCTION=false</code>) untuk
                                    mengaktifkan pembayaran QRIS/VA/e-wallet.
                                </span>
                            </div>
                        )}

                        <p className="mt-3 text-xs leading-relaxed text-slate-500">
                            Pembayaran sukses menambah {plan.interval_days} hari
                            dihitung dari masa aktif terakhir, bukan dari
                            tanggal bayar.
                        </p>
                    </section>
                </div>

                <section className="rounded-xl border border-slate-200 bg-white">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                        <h2 className="font-semibold">Riwayat Pembayaran</h2>
                        <span className="text-xs text-slate-500">
                            {payments.length} transaksi terakhir
                        </span>
                    </div>

                    {payments.length === 0 ? (
                        <div className="px-5 py-10 text-center text-sm text-slate-500">
                            Belum ada transaksi pembayaran. Klik &ldquo;Bayar
                            Sekarang&rdquo; untuk memulai.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[640px] text-left text-sm">
                                <thead className="border-b border-slate-100 bg-slate-50 text-xs text-slate-500">
                                    <tr>
                                        <th className="px-5 py-3 font-medium">
                                            Order ID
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
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {payments.map((payment) => (
                                        <tr key={payment.id}>
                                            <td className="px-5 py-3 font-mono text-xs text-slate-700">
                                                {payment.order_id}
                                            </td>
                                            <td className="px-5 py-3 font-medium tabular-nums">
                                                {formatRupiah(payment.amount)}
                                            </td>
                                            <td className="px-5 py-3 text-slate-600">
                                                {paymentMethodLabel(
                                                    payment.method,
                                                )}
                                            </td>
                                            <td className="px-5 py-3">
                                                <Badge
                                                    variant="secondary"
                                                    className={`border-0 ${paymentStatusClasses[payment.status] ?? 'bg-slate-100 text-slate-700'}`}
                                                >
                                                    {payment.status_label}
                                                </Badge>
                                            </td>
                                            <td className="px-5 py-3 text-xs text-slate-500">
                                                {payment.paid_at_label ??
                                                    payment.created_at_label ??
                                                    '-'}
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
