import { Head } from '@inertiajs/react';
import { InvoiceDocument } from '@/components/billing/invoice-document';
import type { ManagedStore, StorePayment } from '@/types/store';

type Props = {
    store: ManagedStore;
    owner: {
        name: string | null;
        email: string | null;
    };
    payment: StorePayment;
    plan: {
        name: string;
        interval_days: number;
    };
};

export default function StoreBillingInvoice({
    store,
    owner,
    payment,
    plan,
}: Props) {
    return (
        <>
            <Head title={`Invoice ${payment.order_id} — ${store.name}`} />
            <InvoiceDocument
                payment={payment}
                storeName={store.name}
                storeDomain={store.domain}
                ownerName={owner.name}
                ownerEmail={owner.email}
                plan={plan}
                backHref={`/stores/${store.id}/billing`}
                backLabel="Kembali ke Langganan Toko"
            />
        </>
    );
}
