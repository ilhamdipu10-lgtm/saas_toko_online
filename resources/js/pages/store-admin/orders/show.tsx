import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Banknote, Truck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { formatDateTime, formatRupiah } from '@/lib/format';
import { ORDER_STATUS_LABELS, type ManagedStore, type StoreOrder } from '@/types/store';

const statusClasses: Record<string, string> = {
    baru: 'bg-amber-100 text-amber-800',
    diproses: 'bg-blue-100 text-blue-800',
    selesai: 'bg-emerald-100 text-emerald-800',
    batal: 'bg-red-100 text-red-800',
};

export default function OrderShow() {
    const page = usePage();
    const store = page.props.store as ManagedStore;
    const order = page.props.order as StoreOrder;
    const statuses = (page.props.statuses as string[] | undefined) ?? Object.keys(ORDER_STATUS_LABELS);

    const form = useForm({ status: order.status });

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        form.patch(`/stores/${store.id}/orders/${order.id}/status`, { preserveScroll: true });
    };

    return (
        <>
            <Head title={`Pesanan ${order.code}`} />
            <div className="space-y-6">
                <div>
                    <Link
                        href={`/stores/${store.id}/orders`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali ke daftar pesanan
                    </Link>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                        <h1 className="text-2xl font-bold tracking-tight">{order.code}</h1>
                        <Badge
                            variant="secondary"
                            className={`border-0 ${statusClasses[order.status] ?? 'bg-slate-100 text-slate-700'}`}
                        >
                            {ORDER_STATUS_LABELS[order.status] ?? order.status}
                        </Badge>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                        Dibuat {formatDateTime(order.created_at)} • Pembayaran:{' '}
                        {order.payment_method === 'cod' ? 'COD (bayar di tempat)' : 'Transfer manual'}
                    </p>
                </div>

                {form.errors.status && (
                    <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {form.errors.status}
                    </p>
                )}

                <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
                    <div className="space-y-6">
                        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                            <h2 className="border-b border-slate-100 px-5 py-4 font-semibold">
                                Item Pesanan
                            </h2>
                            <ul className="divide-y divide-slate-100">
                                {(order.items ?? []).map((item) => (
                                    <li
                                        key={item.id}
                                        className="flex items-center gap-3 px-5 py-3.5 text-sm"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate font-medium">
                                                {item.product_name}
                                            </p>
                                            <p className="text-xs text-slate-400">
                                                {formatRupiah(item.price)} × {item.quantity}
                                            </p>
                                        </div>
                                        <span className="font-semibold">
                                            {formatRupiah(item.subtotal)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-4">
                                <span className="font-medium">Total</span>
                                <span className="text-lg font-bold">
                                    {formatRupiah(order.total_amount)}
                                </span>
                            </div>
                        </section>

                        {order.notes && (
                            <section className="rounded-xl border border-slate-200 bg-white p-5">
                                <h2 className="font-semibold">Catatan Pembeli</h2>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                    {order.notes}
                                </p>
                            </section>
                        )}
                    </div>

                    <div className="space-y-6">
                        <section className="rounded-xl border border-slate-200 bg-white p-5">
                            <h2 className="flex items-center gap-2 font-semibold">
                                <Truck className="size-4.5 text-slate-400" />
                                Data Pelanggan
                            </h2>
                            <dl className="mt-4 space-y-3 text-sm">
                                <div>
                                    <dt className="text-slate-400">Nama</dt>
                                    <dd className="mt-0.5 font-medium">{order.customer_name}</dd>
                                </div>
                                <div>
                                    <dt className="text-slate-400">No. HP / WhatsApp</dt>
                                    <dd className="mt-0.5 font-medium">{order.customer_phone}</dd>
                                </div>
                                <div>
                                    <dt className="text-slate-400">Alamat Kirim</dt>
                                    <dd className="mt-0.5 leading-relaxed">
                                        {order.customer_address}
                                    </dd>
                                </div>
                            </dl>
                        </section>

                        <form
                            onSubmit={submit}
                            className="space-y-4 rounded-xl border border-slate-200 bg-white p-5"
                        >
                            <h2 className="flex items-center gap-2 font-semibold">
                                <Banknote className="size-4.5 text-slate-400" />
                                Ubah Status
                            </h2>
                            <div className="space-y-1.5">
                                <Label htmlFor="status">Status Pesanan</Label>
                                <select
                                    id="status"
                                    value={form.data.status}
                                    onChange={(e) => form.setData('status', e.target.value)}
                                    className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500"
                                >
                                    {statuses.map((status) => (
                                        <option key={status} value={status}>
                                            {ORDER_STATUS_LABELS[status] ?? status}
                                        </option>
                                    ))}
                                </select>
                                <p className="text-xs leading-relaxed text-slate-400">
                                    Membatalkan pesanan akan mengembalikan stok produk. Mengaktifkan
                                    kembali pesanan batal akan mengurangi stok lagi.
                                </p>
                            </div>
                            <Button type="submit" className="w-full" disabled={form.processing}>
                                {form.processing ? 'Menyimpan…' : 'Simpan Status'}
                            </Button>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
}
