import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ProductImage } from '@/components/storefront/product-image';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { formatRupiah } from '@/lib/format';
import type { ManagedStore, StoreCategory, StoreProduct } from '@/types/store';

export default function ProductForm() {
    const page = usePage();
    const store = page.props.store as ManagedStore;
    const product = page.props.product as StoreProduct | null;
    const categories = (page.props.categories as StoreCategory[] | undefined) ?? [];
    const isEditing = product !== null;

    const form = useForm({
        name: product?.name ?? '',
        category_id: product?.category_id ?? (product?.category?.id ?? ''),
        description: product?.description ?? '',
        price: product?.price ?? '',
        compare_at_price: product?.compare_at_price ?? '',
        stock: product?.stock ?? 0,
        image_url: product?.image_url ?? '',
        badge: product?.badge ?? '',
        is_active: product?.is_active ?? true,
    });

    const submit = (event: React.FormEvent) => {
        event.preventDefault();

        form.transform((data) => ({
            ...data,
            category_id: data.category_id === '' ? null : Number(data.category_id),
            price: Number(data.price),
            compare_at_price:
                data.compare_at_price === '' || data.compare_at_price === null
                    ? null
                    : Number(data.compare_at_price),
            stock: Number(data.stock),
        }));

        if (isEditing) {
            form.put(`/stores/${store.id}/products/${product.id}`);
        } else {
            form.post(`/stores/${store.id}/products`);
        }
    };

    const pricePreview = Number(form.data.price || 0);
    const comparePreview = Number(form.data.compare_at_price || 0);

    return (
        <>
            <Head title={isEditing ? 'Edit Produk' : 'Tambah Produk'} />
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        {isEditing ? 'Edit Produk' : 'Tambah Produk'}
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        {isEditing
                            ? `Mengubah: ${product.name}`
                            : 'Produk baru langsung tampil di etalase setelah disimpan.'}
                    </p>
                </div>

                <form
                    onSubmit={submit}
                    className="grid gap-8 rounded-xl border border-slate-200 bg-white p-6 lg:grid-cols-[1fr_300px]"
                    noValidate
                >
                    <div className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="name">Nama Produk</Label>
                            <Input
                                id="name"
                                value={form.data.name}
                                onChange={(e) => form.setData('name', e.target.value)}
                                placeholder="cth: Beras Premium 5kg"
                                required
                            />
                            {form.errors.name && (
                                <p className="text-sm text-red-600">{form.errors.name}</p>
                            )}
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="category_id">Kategori</Label>
                                <select
                                    id="category_id"
                                    value={String(form.data.category_id)}
                                    onChange={(e) => form.setData('category_id', e.target.value)}
                                    className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500"
                                >
                                    <option value="">Tanpa kategori</option>
                                    {categories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                                {form.errors.category_id && (
                                    <p className="text-sm text-red-600">{form.errors.category_id}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="badge">Badge (opsional)</Label>
                                <Input
                                    id="badge"
                                    value={form.data.badge as string}
                                    onChange={(e) => form.setData('badge', e.target.value)}
                                    placeholder="cth: Terlaris, Promo, Baru"
                                />
                                {form.errors.badge && (
                                    <p className="text-sm text-red-600">{form.errors.badge}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-3">
                            <div className="space-y-2">
                                <Label htmlFor="price">Harga (Rp)</Label>
                                <Input
                                    id="price"
                                    type="number"
                                    min={0}
                                    step={100}
                                    value={form.data.price}
                                    onChange={(e) => form.setData('price', e.target.value)}
                                    required
                                />
                                {pricePreview > 0 && (
                                    <p className="text-xs text-slate-400">
                                        = {formatRupiah(pricePreview)}
                                    </p>
                                )}
                                {form.errors.price && (
                                    <p className="text-sm text-red-600">{form.errors.price}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="compare_at_price">Harga Coret (opsional)</Label>
                                <Input
                                    id="compare_at_price"
                                    type="number"
                                    min={0}
                                    step={100}
                                    value={form.data.compare_at_price}
                                    onChange={(e) =>
                                        form.setData('compare_at_price', e.target.value)
                                    }
                                    placeholder="Harga sebelum promo"
                                />
                                {comparePreview > pricePreview && pricePreview >= 0 && (
                                    <p className="text-xs text-slate-400">
                                        = {formatRupiah(comparePreview)} (diskon{' '}
                                        {Math.round(
                                            ((comparePreview - pricePreview) / comparePreview) *
                                                100,
                                        )}
                                        %)
                                    </p>
                                )}
                                {form.errors.compare_at_price && (
                                    <p className="text-sm text-red-600">
                                        {form.errors.compare_at_price}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="stock">Stok</Label>
                                <Input
                                    id="stock"
                                    type="number"
                                    min={0}
                                    value={form.data.stock}
                                    onChange={(e) =>
                                        form.setData('stock', Number(e.target.value))
                                    }
                                    required
                                />
                                {form.errors.stock && (
                                    <p className="text-sm text-red-600">{form.errors.stock}</p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Deskripsi Produk</Label>
                            <Textarea
                                id="description"
                                value={form.data.description as string}
                                onChange={(e) => form.setData('description', e.target.value)}
                                placeholder="Jelaskan produknya: bahan, ukuran, keunggulan…"
                                rows={5}
                            />
                            {form.errors.description && (
                                <p className="text-sm text-red-600">{form.errors.description}</p>
                            )}
                        </div>

                        <label className="flex items-center gap-2.5 text-sm font-medium">
                            <Checkbox
                                checked={Boolean(form.data.is_active)}
                                onCheckedChange={(checked) =>
                                    form.setData('is_active', checked === true)
                                }
                            />
                            Produk aktif (tampil di etalase)
                        </label>
                    </div>

                    <div className="space-y-5">
                        <div className="space-y-2">
                            <Label>Pratinjau Foto</Label>
                            <ProductImage
                                src={(form.data.image_url as string) || null}
                                alt="Pratinjau produk"
                                className="aspect-[4/3] w-full rounded-xl border border-slate-200 object-cover"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="image_url">URL Foto Produk</Label>
                            <Input
                                id="image_url"
                                value={form.data.image_url as string}
                                onChange={(e) => form.setData('image_url', e.target.value)}
                                placeholder="https://…"
                            />
                            <p className="text-xs leading-relaxed text-slate-400">
                                Tempel tautan foto dari internet. Kosongkan untuk memakai gambar
                                bawaan.
                            </p>
                            {form.errors.image_url && (
                                <p className="text-sm text-red-600">{form.errors.image_url}</p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5 lg:col-span-2">
                        <Button type="submit" disabled={form.processing} size="lg">
                            {form.processing
                                ? 'Menyimpan…'
                                : isEditing
                                  ? 'Simpan Perubahan'
                                  : 'Tambah Produk'}
                        </Button>
                        <Link
                            href={`/stores/${store.id}/products`}
                            className="text-sm font-medium text-slate-600 hover:text-slate-900"
                        >
                            Batal
                        </Link>
                    </div>
                </form>
            </div>
        </>
    );
}
