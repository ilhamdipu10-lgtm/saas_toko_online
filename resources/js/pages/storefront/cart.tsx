import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Banknote, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
import { ProductImage } from '@/components/storefront/product-image';
import { StorefrontLayout } from '@/components/storefront/storefront-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { formatRupiah } from '@/lib/format';
import type { CartItem, TenantStoreInfo } from '@/types/store';

export default function Cart() {
    const page = usePage();
    const tenantStore = page.props.tenantStore as TenantStoreInfo | null;
    const items = (page.props.items as CartItem[] | undefined) ?? [];
    const total = (page.props.total as number | undefined) ?? 0;
    const accent = tenantStore?.primary_color ?? '#2563EB';

    const form = useForm({
        customer_name: '',
        customer_phone: '',
        customer_address: '',
        payment_method: 'cod',
        notes: '',
    });

    const updateQuantity = (productId: number, quantity: number) => {
        router.post(
            '/cart/update',
            { quantities: { [productId]: quantity } },
            { preserveScroll: true },
        );
    };

    const removeItem = (productId: number) => {
        router.delete(`/cart/remove/${productId}`, { preserveScroll: true });
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/checkout');
    };

    const inputClassName =
        'flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400';

    return (
        <StorefrontLayout>
            <Head title={`Keranjang — ${tenantStore?.name ?? 'Toko'}`} />

            <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    Keranjang Belanja
                </h1>

                {items.length === 0 ? (
                    <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
                        <span className="flex size-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                            <ShoppingCart className="size-7" />
                        </span>
                        <h2 className="mt-4 text-lg font-semibold">Keranjangmu masih kosong</h2>
                        <p className="mt-1 max-w-md text-sm text-slate-500">
                            Yuk jelajahi katalog dan tambahkan produk yang kamu suka.
                        </p>
                        <Link
                            href="/"
                            className="mt-5 inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-white"
                            style={{ backgroundColor: accent }}
                        >
                            Mulai Belanja
                        </Link>
                    </div>
                ) : (
                    <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_400px]">
                        {/* Items */}
                        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                            <ul className="divide-y divide-slate-100">
                                {items.map((item) => (
                                    <li key={item.product.id} className="flex gap-4 p-4 sm:p-5">
                                        <Link href={`/product/${item.product.slug}`}>
                                            <ProductImage
                                                src={item.product.image_url}
                                                alt={item.product.name}
                                                className="size-20 shrink-0 rounded-xl border border-slate-100 object-cover sm:size-24"
                                            />
                                        </Link>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <Link
                                                        href={`/product/${item.product.slug}`}
                                                        className="line-clamp-2 font-medium hover:underline"
                                                    >
                                                        {item.product.name}
                                                    </Link>
                                                    {item.product.category && (
                                                        <p className="mt-0.5 text-xs text-slate-400">
                                                            {item.product.category.name}
                                                        </p>
                                                    )}
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(item.product.id)}
                                                    className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                                    aria-label={`Hapus ${item.product.name}`}
                                                >
                                                    <Trash2 className="size-4.5" />
                                                </button>
                                            </div>

                                            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                                                <div className="flex items-center rounded-lg border border-slate-300">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            updateQuantity(
                                                                item.product.id,
                                                                item.quantity - 1,
                                                            )
                                                        }
                                                        className="flex size-9 items-center justify-center rounded-l-lg hover:bg-slate-100"
                                                        aria-label="Kurangi jumlah"
                                                    >
                                                        <Minus className="size-3.5" />
                                                    </button>
                                                    <span className="w-10 text-center text-sm font-medium">
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            updateQuantity(
                                                                item.product.id,
                                                                item.quantity + 1,
                                                            )
                                                        }
                                                        disabled={
                                                            item.quantity >= item.product.stock
                                                        }
                                                        className="flex size-9 items-center justify-center rounded-r-lg hover:bg-slate-100 disabled:opacity-40"
                                                        aria-label="Tambah jumlah"
                                                    >
                                                        <Plus className="size-3.5" />
                                                    </button>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-xs text-slate-400">
                                                        {formatRupiah(item.product.price)} ×{' '}
                                                        {item.quantity}
                                                    </p>
                                                    <p className="font-bold">
                                                        {formatRupiah(item.subtotal)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                            <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 text-sm text-slate-500">
                                Stok diperiksa kembali saat checkout. Ongkos kirim dikonfirmasi
                                penjual via WhatsApp.
                            </div>
                        </section>

                        {/* Checkout form */}
                        <form
                            onSubmit={submit}
                            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:sticky lg:top-28"
                            noValidate
                        >
                            <h2 className="text-lg font-bold">Checkout</h2>

                            <div className="space-y-1.5">
                                <Label htmlFor="customer_name">Nama Penerima</Label>
                                <Input
                                    id="customer_name"
                                    value={form.data.customer_name}
                                    onChange={(e) => form.setData('customer_name', e.target.value)}
                                    placeholder="cth: Budi Santoso"
                                    required
                                    className={inputClassName}
                                />
                                {form.errors.customer_name && (
                                    <p className="text-sm text-red-600">{form.errors.customer_name}</p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="customer_phone">No. HP / WhatsApp</Label>
                                <Input
                                    id="customer_phone"
                                    value={form.data.customer_phone}
                                    onChange={(e) => form.setData('customer_phone', e.target.value)}
                                    placeholder="cth: 081234567890"
                                    required
                                    className={inputClassName}
                                />
                                {form.errors.customer_phone && (
                                    <p className="text-sm text-red-600">{form.errors.customer_phone}</p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="customer_address">Alamat Lengkap</Label>
                                <Textarea
                                    id="customer_address"
                                    value={form.data.customer_address}
                                    onChange={(e) =>
                                        form.setData('customer_address', e.target.value)
                                    }
                                    placeholder="Jalan, nomor rumah, RT/RW, kelurahan, kecamatan, kota, kode pos"
                                    required
                                    rows={3}
                                    className="text-sm"
                                />
                                {form.errors.customer_address && (
                                    <p className="text-sm text-red-600">
                                        {form.errors.customer_address}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label>Metode Pembayaran</Label>
                                <div className="grid grid-cols-2 gap-2">
                                    {[
                                        { id: 'cod', label: 'COD', hint: 'Bayar di tempat' },
                                        {
                                            id: 'transfer',
                                            label: 'Transfer',
                                            hint: 'Konfirmasi via WA',
                                        },
                                    ].map((method) => {
                                        const selected = form.data.payment_method === method.id;
                                        return (
                                            <button
                                                key={method.id}
                                                type="button"
                                                onClick={() =>
                                                    form.setData('payment_method', method.id)
                                                }
                                                className={`rounded-lg border px-3 py-2.5 text-left ${
                                                    selected
                                                        ? 'border-slate-900 bg-slate-900 text-white'
                                                        : 'border-slate-300 hover:border-slate-400'
                                                }`}
                                                aria-pressed={selected}
                                            >
                                                <span className="block text-sm font-semibold">
                                                    {method.label}
                                                </span>
                                                <span
                                                    className={`block text-[11px] ${selected ? 'text-slate-300' : 'text-slate-400'}`}
                                                >
                                                    {method.hint}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                                {form.errors.payment_method && (
                                    <p className="text-sm text-red-600">
                                        {form.errors.payment_method}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="notes">Catatan (opsional)</Label>
                                <Textarea
                                    id="notes"
                                    value={form.data.notes}
                                    onChange={(e) => form.setData('notes', e.target.value)}
                                    placeholder="cth: Titip di pos satpam"
                                    rows={2}
                                    className="text-sm"
                                />
                                {form.errors.notes && (
                                    <p className="text-sm text-red-600">{form.errors.notes}</p>
                                )}
                            </div>

                            {(form.errors as unknown as Record<string, string | undefined>)
                                .cart && (
                                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                                    {
                                        (form.errors as unknown as Record<string, string | undefined>)
                                            .cart
                                    }
                                </p>
                            )}

                            <div className="space-y-1.5 border-t border-slate-100 pt-4 text-sm">
                                <div className="flex justify-between text-slate-500">
                                    <span>Subtotal produk</span>
                                    <span>{formatRupiah(total)}</span>
                                </div>
                                <div className="flex justify-between text-slate-500">
                                    <span>Ongkos kirim</span>
                                    <span>Dikonfirmasi penjual</span>
                                </div>
                                <div className="flex justify-between pt-1.5 text-base font-bold">
                                    <span>Total bayar</span>
                                    <span>{formatRupiah(total)}</span>
                                </div>
                            </div>

                            <Button
                                type="submit"
                                disabled={form.processing}
                                className="h-11 w-full text-white hover:opacity-90"
                                style={{ backgroundColor: accent }}
                            >
                                <Banknote className="size-4.5" />
                                {form.processing ? 'Memproses…' : 'Buat Pesanan'}
                            </Button>
                            <p className="text-center text-xs text-slate-400">
                                Pesananmu langsung masuk ke dashboard penjual.
                            </p>
                        </form>
                    </div>
                )}
            </div>
        </StorefrontLayout>
    );
}
