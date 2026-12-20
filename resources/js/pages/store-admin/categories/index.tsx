import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { ManagedStore, StoreCategory } from '@/types/store';

function CategoryEditRow({
    category,
    storeId,
    onCancel,
}: {
    category: StoreCategory;
    storeId: string;
    onCancel: () => void;
}) {
    const form = useForm({
        name: category.name,
        description: category.description ?? '',
        sort_order: category.sort_order ?? 0,
    });

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                form.put(`/stores/${storeId}/categories/${category.id}`, {
                    onSuccess: onCancel,
                    preserveScroll: true,
                });
            }}
            className="space-y-3 bg-blue-50/60 px-5 py-4"
            noValidate
        >
            <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
                <div className="space-y-1.5">
                    <Label htmlFor={`name-${category.id}`}>Nama</Label>
                    <Input
                        id={`name-${category.id}`}
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        required
                    />
                    {form.errors.name && (
                        <p className="text-sm text-red-600">{form.errors.name}</p>
                    )}
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor={`sort-${category.id}`}>Urutan</Label>
                    <Input
                        id={`sort-${category.id}`}
                        type="number"
                        min={0}
                        value={form.data.sort_order}
                        onChange={(e) => form.setData('sort_order', Number(e.target.value))}
                    />
                </div>
            </div>
            <div className="space-y-1.5">
                <Label htmlFor={`desc-${category.id}`}>Deskripsi</Label>
                <Textarea
                    id={`desc-${category.id}`}
                    value={form.data.description}
                    onChange={(e) => form.setData('description', e.target.value)}
                    rows={2}
                />
            </div>
            <div className="flex gap-2">
                <Button type="submit" size="sm" disabled={form.processing}>
                    Simpan
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
                    Batal
                </Button>
            </div>
        </form>
    );
}

export default function CategoriesIndex() {
    const page = usePage();
    const store = page.props.store as ManagedStore;
    const categories = (page.props.categories as StoreCategory[] | undefined) ?? [];
    const [editingId, setEditingId] = useState<number | null>(null);

    const createForm = useForm({
        name: '',
        description: '',
        sort_order: 0,
    });

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        createForm.post(`/stores/${store.id}/categories`, {
            onSuccess: () => createForm.reset(),
            preserveScroll: true,
        });
    };

    const deleteCategory = (category: StoreCategory) => {
        if (
            window.confirm(
                `Hapus kategori "${category.name}"? Produk di dalamnya tidak ikut terhapus, hanya menjadi tanpa kategori.`,
            )
        ) {
            router.delete(`/stores/${store.id}/categories/${category.id}`, {
                preserveScroll: true,
            });
        }
    };

    return (
        <>
            <Head title="Kategori — Kelola Toko" />
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Kategori</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Kelompokkan produk agar pelanggan mudah menemukan yang dicari.
                    </p>
                </div>

                <form
                    onSubmit={submit}
                    className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-[1fr_1fr_130px_auto] sm:items-end"
                    noValidate
                >
                    <div className="space-y-1.5">
                        <Label htmlFor="name">Nama Kategori Baru</Label>
                        <Input
                            id="name"
                            value={createForm.data.name}
                            onChange={(e) => createForm.setData('name', e.target.value)}
                            placeholder="cth: Minuman"
                            required
                        />
                        {createForm.errors.name && (
                            <p className="text-sm text-red-600">{createForm.errors.name}</p>
                        )}
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="description">Deskripsi (opsional)</Label>
                        <Input
                            id="description"
                            value={createForm.data.description}
                            onChange={(e) => createForm.setData('description', e.target.value)}
                            placeholder="Singkat saja"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="sort_order">Urutan</Label>
                        <Input
                            id="sort_order"
                            type="number"
                            min={0}
                            value={createForm.data.sort_order}
                            onChange={(e) =>
                                createForm.setData('sort_order', Number(e.target.value))
                            }
                        />
                    </div>
                    <Button type="submit" disabled={createForm.processing}>
                        <Plus className="size-4" />
                        Tambah
                    </Button>
                </form>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                    {categories.length === 0 ? (
                        <p className="px-5 py-14 text-center text-sm text-slate-500">
                            Belum ada kategori. Tambahkan kategori pertamamu lewat formulir di
                            atas.
                        </p>
                    ) : (
                        <ul className="divide-y divide-slate-100">
                            {categories.map((category) => (
                                <li key={category.id}>
                                    {editingId === category.id ? (
                                        <CategoryEditRow
                                            category={category}
                                            storeId={store.id}
                                            onCancel={() => setEditingId(null)}
                                        />
                                    ) : (
                                        <div className="flex items-center gap-3 px-5 py-4">
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate font-medium">
                                                    {category.name}
                                                </p>
                                                <p className="truncate text-xs text-slate-400">
                                                    /{category.slug}
                                                    {category.description
                                                        ? ` — ${category.description}`
                                                        : ''}
                                                </p>
                                            </div>
                                            <span className="shrink-0 text-xs text-slate-500">
                                                {category.products_count ?? 0} produk
                                            </span>
                                            <div className="flex shrink-0 gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => setEditingId(category.id)}
                                                    aria-label={`Edit ${category.name}`}
                                                >
                                                    <Pencil className="size-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-red-600 hover:text-red-700"
                                                    onClick={() => deleteCategory(category)}
                                                    aria-label={`Hapus ${category.name}`}
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <p className="text-sm text-slate-500">
                    Kembali ke{' '}
                    <Link
                        href={`/stores/${store.id}/products`}
                        className="font-medium text-blue-700 hover:underline"
                    >
                        daftar produk
                    </Link>{' '}
                    untuk menempatkan produk ke kategori.
                </p>
            </div>
        </>
    );
}
