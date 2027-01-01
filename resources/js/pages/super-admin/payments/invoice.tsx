import { Head } from '@inertiajs/react';
import { InvoiceDocument } from '@/components/billing/invoice-document';
import type { AdminPayment } from '@/types/store';

type Props = {
    payment: AdminPayment;
    plan: {
        name: string;
        interval_days: number;
    };
};

export default function SuperAdminPaymentInvoice({ payment, plan }: Props) {
    return (
        <>
            <Head title={`Invoice ${payment.order_id} — Super Admin`} />
            <InvoiceDocument
                payment={payment}
                storeName={payment.store_name}
                storeDomain={payment.store_domain}
                ownerName={payment.owner_name}
                ownerEmail={payment.owner_email}
                plan={plan}
                backHref="/admin/payments"
                backLabel="Kembali ke Riwayat Pembayaran"
            />
        </>
    );
}
