import { Link } from '@inertiajs/react';
import { ArrowLeft, ExternalLink, Printer, Store } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatRupiah, paymentMethodLabel } from '@/lib/format';
import { PAYMENT_STATUS_CLASSES, type StorePayment } from '@/types/store';

type InvoiceProps = {
    payment: StorePayment;
    storeName: string | null | undefined;
    storeDomain: string | null | undefined;
    ownerName: string | null | undefined;
    ownerEmail: string | null | undefined;
    plan: {
        name: string;
        interval_days: number;
    };
    backHref: string;
    backLabel: string;
};

export function InvoiceDocument({
    payment,
    storeName,
    storeDomain,
    ownerName,
    ownerEmail,
    plan,
    backHref,
    backLabel,
}: InvoiceProps) {
    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
                <Button variant="outline" asChild>
                    <Link href={backHref}>
                        <ArrowLeft className="size-4" />
                        {backLabel}
                    </Link>
                </Button>

                <div className="flex flex-wrap items-center gap-2">
                    {payment.status === 'pending' && payment.redirect_url && (
                        <Button variant="outline" asChild>
                            <a href={payment.redirect_url}>
                                Lanjutkan Pembayaran
                                <ExternalLink className="size-4" />
                            </a>
                        </Button>
                    )}
                    <Button onClick={() => window.print()}>
                        <Printer className="size-4" />
                        Cetak / Simpan PDF
                    </Button>
                </div>
            </div>

            <article className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10 print:max-w-none print:border-0 print:p-0 print:shadow-none">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
                    <div className="flex items-center gap-3">
                        <span className="flex size-11 items-center justify-center rounded-xl bg-slate-900 text-white">
                            <Store className="size-5" />
                        </span>
                        <div>
                            <p className="text-lg font-bold tracking-tight text-slate-900">
                                Tokoku
                            </p>
                            <p className="text-xs text-slate-500">
                                Platform Toko Online UMKM Indonesia
                            </p>
                        </div>
                    </div>

                    <div className="text-left sm:text-right">
                        <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                            Invoice Langganan
                        </p>
                        <p className="mt-1 font-mono text-base font-bold text-slate-900">
                            {payment.order_id}
                        </p>
                        <div className="mt-2">
                            <Badge
                                variant="secondary"
                                className={`border-0 ${PAYMENT_STATUS_CLASSES[payment.status] ?? 'bg-slate-100 text-slate-700'}`}
                            >
                                {payment.status_label}
                            </Badge>
                        </div>
                    </div>
                </div>

                <div className="mt-6 grid gap-6 border-b border-slate-100 pb-6 sm:grid-cols-2">
                    <div>
                        <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                            Ditagihkan Kepada
                        </p>
                        <p className="mt-1.5 font-semibold text-slate-900">
                            {storeName ?? '-'}
                        </p>
                        {storeDomain && (
                            <p className="text-xs text-slate-500">
                                {storeDomain}
                            </p>
                        )}
                        <p className="mt-2 text-sm text-slate-700">
                            {ownerName ?? '-'}
                        </p>
                        <p className="text-xs text-slate-500">
                            {ownerEmail ?? '-'}
                        </p>
                    </div>

                    <dl className="space-y-2 text-sm">
                        <div className="flex justify-between gap-4">
                            <dt className="text-slate-500">Tanggal Terbit</dt>
                            <dd className="font-medium text-slate-900">
                                {payment.created_at_label ?? '-'}
                            </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                            <dt className="text-slate-500">Tanggal Lunas</dt>
                            <dd className="font-medium text-slate-900">
                                {payment.paid_at_label ?? '-'}
                            </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                            <dt className="text-slate-500">Metode Bayar</dt>
                            <dd className="font-medium text-slate-900">
                                {paymentMethodLabel(payment.method)}
                            </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                            <dt className="text-slate-500">Gateway</dt>
                            <dd className="font-medium text-slate-900 uppercase">
                                {payment.provider ?? 'doku'}
                            </dd>
                        </div>
                        {payment.provider_transaction_id && (
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-500">Ref Gateway</dt>
                                <dd className="font-mono text-xs text-slate-700">
                                    {payment.provider_transaction_id}
                                </dd>
                            </div>
                        )}
                    </dl>
                </div>

                <div className="mt-6 overflow-hidden rounded-xl border border-slate-200">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                            <tr>
                                <th className="px-4 py-3 font-medium">
                                    Deskripsi
                                </th>
                                <th className="px-4 py-3 text-center font-medium">
                                    Qty
                                </th>
                                <th className="px-4 py-3 text-right font-medium">
                                    Nominal
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td className="px-4 py-4">
                                    <p className="font-medium text-slate-900">
                                        Langganan Paket {plan.name} (
                                        {plan.interval_days} hari)
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        Akses penuh etalase toko, database
                                        terpisah, dan 0% komisi transaksi.
                                    </p>
                                </td>
                                <td className="px-4 py-4 text-center tabular-nums">
                                    1
                                </td>
                                <td className="px-4 py-4 text-right font-medium tabular-nums">
                                    {formatRupiah(payment.amount)}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div className="mt-6 flex flex-col items-end gap-1 border-t border-slate-200 pt-4">
                    <div className="flex w-full max-w-xs justify-between text-base font-bold text-slate-900">
                        <span>Total Tagihan</span>
                        <span className="tabular-nums">
                            {formatRupiah(payment.amount)}
                        </span>
                    </div>
                    <p className="text-xs text-slate-500">
                        Mata uang: {payment.currency} · 0% pajak/biaya admin
                        platform
                    </p>
                </div>

                <div className="mt-8 border-t border-dashed border-slate-200 pt-4 text-xs text-slate-500">
                    Invoice ini dibuat secara otomatis oleh sistem Tokoku dan
                    sah sebagai bukti riwayat tagihan langganan toko.
                </div>
            </article>
        </div>
    );
}
