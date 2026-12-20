import { Head, Link, usePage } from '@inertiajs/react';
import { CheckCircle2, MessageCircle, ShoppingBag } from 'lucide-react';
import { StorefrontLayout } from '@/components/storefront/storefront-layout';
import { formatRupiah, whatsappLink } from '@/lib/format';
import type { StoreOrder, TenantStoreInfo } from '@/types/store';

export default function Success() {
    const page = usePage();
    const tenantStore = page.props.tenantStore as TenantStoreInfo | null;
    const order = page.props.order as StoreOrder;
    const accent = tenantStore?.primary_color ?? '#2563EB';

    const waLink = whatsappLink(
        tenantStore?.whatsapp,
        `Halo ${tenantStore?.name ?? 'toko'}, saya baru saja membuat pesanan ${order.code} sebesar ${formatRupiah(order.total_amount)}. Mohon konfirmasinya ya, terima kasih.`,
    );

    return (
        <StorefrontLayout>
            <Head title={`Pesanan ${order.code} Berhasil`} />

            <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6 lg:py-16">
                <div className="text-center">
                    <span
                        className="mx-auto flex size-16 items-center justify-center rounded-full text-white"
                        style={{ backgroundColor: accent }}
                    >
                        <CheckCircle2 className="size-9" />
                    </span>
                    <h1 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
                        Pesanan Berhasil Dibuat!
                    </h1>
                    <p className="mt-2 text-slate-500">
                        Nomor pesananmu <strong className="text-slate-900">{order.code}</strong>{' '}
                        sudah masuk ke dashboard penjual.
                    </p>
                </div>

                <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                    <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
                        <dl className="grid gap-3 text-sm sm:grid-cols-2">
                            <div>
                                <dt className="text-slate-400">Nama Penerima</dt>
                                <dd className="mt-0.5 font-medium">{order.customer_name}</dd>
                            </div>
                            <div>
                                <dt className="text-slate-400">Pembayaran</dt>
                                <dd className="mt-0.5 font-medium">
                                    {order.payment_method === 'cod'
                                        ? 'COD — bayar saat diterima'
                                        : 'Transfer manual'}
                                </dd>
                            </div>
                            <div className="sm:col-span-2">
                                <dt className="text-slate-400">Alamat</dt>
                                <dd className="mt-0.5 leading-relaxed">{order.customer_address}</dd>
                            </div>
                        </dl>
                    </div>

                    <ul className="divide-y divide-slate-100">
                        {(order.items ?? []).map((item) => (
                            <li
                                key={item.id}
                                className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm sm:px-6"
                            >
                                <span className="min-w-0">
                                    <span className="block truncate font-medium">
                                        {item.product_name}
                                    </span>
                                    <span className="text-xs text-slate-400">
                                        {formatRupiah(item.price)} × {item.quantity}
                                    </span>
                                </span>
                                <span className="font-semibold">{formatRupiah(item.subtotal)}</span>
                            </li>
                        ))}
                    </ul>

                    <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-4 sm:px-6">
                        <span className="font-medium">Total yang harus dibayar</span>
                        <span className="text-lg font-bold">{formatRupiah(order.total_amount)}</span>
                    </div>
                </section>

                <p className="mt-4 text-center text-xs text-slate-400">
                    Dibuat {order.created_at} • Simpan nomor pesanan ini untuk konfirmasi.
                </p>

                <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                    {waLink && (
                        <a
                            href={waLink}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#25D366] px-5 text-sm font-medium text-white hover:opacity-90"
                        >
                            <MessageCircle className="size-4.5" />
                            Konfirmasi via WhatsApp
                        </a>
                    )}
                    <Link
                        href="/"
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium text-white hover:opacity-90"
                        style={{ backgroundColor: accent }}
                    >
                        <ShoppingBag className="size-4.5" />
                        Lanjut Belanja
                    </Link>
                </div>
            </div>
        </StorefrontLayout>
    );
}
