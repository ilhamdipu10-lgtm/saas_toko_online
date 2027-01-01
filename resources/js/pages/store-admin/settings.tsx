import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { AlertTriangle, LayoutTemplate } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PLAN_LABELS, type ManagedStore } from '@/types/store';

type StoreSettings = {
    store_name?: string | null;
    tagline?: string | null;
    description?: string | null;
    whatsapp?: string | null;
    address?: string | null;
    primary_color?: string | null;
};

export default function Settings() {
    const page = usePage();
    const store = page.props.store as ManagedStore;
    const settings = (page.props.settings as StoreSettings | undefined) ?? {};
    const activeTemplate = page.props.activeTemplate as
        | { key: string; name: string }
        | undefined;
    const [confirmingDelete, setConfirmingDelete] = useState(false);

    const form = useForm({
        name: settings.store_name ?? store.name,
        description: settings.description ?? store.description ?? '',
        tagline: settings.tagline ?? '',
        whatsapp: settings.whatsapp ?? '',
        address: settings.address ?? '',
        primary_color: settings.primary_color ?? '#2563EB',
    });

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        form.put(`/stores/${store.id}/settings`, { preserveScroll: true });
    };

    const deleteStore = () => {
        form.delete(`/stores/${store.id}`);
    };

    const colorValue = /^#[0-9A-Fa-f]{6}$/.test(form.data.primary_color)
        ? form.data.primary_color
        : '#2563EB';

    return (
        <>
            <Head title="Pengaturan Toko" />
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Pengaturan Toko
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Informasi ini tampil di etalase {store.domain}. Paket
                        saat ini:{' '}
                        <span className="font-medium text-slate-700">
                            {PLAN_LABELS[store.plan] ?? store.plan}
                        </span>
                    </p>
                </div>

                <form
                    onSubmit={submit}
                    className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
                    noValidate
                >
                    <div className="space-y-2">
                        <Label htmlFor="name">Nama Toko</Label>
                        <Input
                            id="name"
                            value={form.data.name}
                            onChange={(e) =>
                                form.setData('name', e.target.value)
                            }
                            required
                        />
                        {form.errors.name && (
                            <p className="text-sm text-red-600">
                                {form.errors.name}
                            </p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="tagline">Tagline</Label>
                        <Input
                            id="tagline"
                            value={form.data.tagline}
                            onChange={(e) =>
                                form.setData('tagline', e.target.value)
                            }
                            placeholder="cth: Sembako segar, harga bersahabat"
                        />
                        {form.errors.tagline && (
                            <p className="text-sm text-red-600">
                                {form.errors.tagline}
                            </p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Deskripsi Toko</Label>
                        <Textarea
                            id="description"
                            value={form.data.description}
                            onChange={(e) =>
                                form.setData('description', e.target.value)
                            }
                            rows={3}
                            placeholder="Ceritakan tokomu dalam satu-dua kalimat…"
                        />
                        {form.errors.description && (
                            <p className="text-sm text-red-600">
                                {form.errors.description}
                            </p>
                        )}
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="whatsapp">Nomor WhatsApp</Label>
                            <Input
                                id="whatsapp"
                                value={form.data.whatsapp}
                                onChange={(e) =>
                                    form.setData('whatsapp', e.target.value)
                                }
                                placeholder="cth: 081234567890"
                            />
                            <p className="text-xs text-slate-400">
                                Tombol chat WhatsApp di etalase mengarah ke
                                nomor ini.
                            </p>
                            {form.errors.whatsapp && (
                                <p className="text-sm text-red-600">
                                    {form.errors.whatsapp}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="address">Alamat</Label>
                            <Input
                                id="address"
                                value={form.data.address}
                                onChange={(e) =>
                                    form.setData('address', e.target.value)
                                }
                                placeholder="cth: Jl. Merdeka No. 12, Bandung"
                            />
                            {form.errors.address && (
                                <p className="text-sm text-red-600">
                                    {form.errors.address}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="primary_color">
                            Warna Utama Etalase
                        </Label>
                        <div className="flex max-w-sm items-center gap-3">
                            <input
                                id="primary_color"
                                type="color"
                                value={colorValue}
                                onChange={(e) =>
                                    form.setData(
                                        'primary_color',
                                        e.target.value,
                                    )
                                }
                                className="size-10 shrink-0 cursor-pointer rounded-md border border-slate-300 bg-white p-1"
                            />
                            <Input
                                value={form.data.primary_color}
                                onChange={(e) =>
                                    form.setData(
                                        'primary_color',
                                        e.target.value,
                                    )
                                }
                                placeholder="#2563EB"
                                className="font-mono"
                            />
                            <span
                                className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-white"
                                style={{ backgroundColor: colorValue }}
                            >
                                Pratinjau
                            </span>
                        </div>
                        {form.errors.primary_color && (
                            <p className="text-sm text-red-600">
                                {form.errors.primary_color}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                        <div>
                            <p className="text-xs font-medium text-slate-500">
                                Template Etalase Aktif
                            </p>
                            <p className="text-sm font-semibold text-slate-900">
                                {activeTemplate?.name ?? 'Marketplace Modern'}
                            </p>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                            <Link href={`/stores/${store.id}/templates`}>
                                <LayoutTemplate className="size-4" />
                                Pilih / Ganti Template
                            </Link>
                        </Button>
                    </div>

                    <div className="border-t border-slate-100 pt-5">
                        <Button
                            type="submit"
                            disabled={form.processing}
                            size="lg"
                        >
                            {form.processing
                                ? 'Menyimpan…'
                                : 'Simpan Pengaturan'}
                        </Button>
                    </div>
                </form>

                <section className="rounded-xl border border-red-200 bg-red-50 p-6">
                    <h2 className="flex items-center gap-2 font-semibold text-red-800">
                        <AlertTriangle className="size-4.5" />
                        Hapus Toko
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-red-700">
                        Menghapus toko akan menghapus seluruh data toko beserta
                        databasenya secara permanen. Tindakan ini tidak bisa
                        dibatalkan.
                    </p>
                    {!confirmingDelete ? (
                        <Button
                            type="button"
                            variant="destructive"
                            className="mt-4"
                            onClick={() => setConfirmingDelete(true)}
                        >
                            Hapus Toko Ini
                        </Button>
                    ) : (
                        <div className="mt-4 flex flex-wrap items-center gap-3">
                            <span className="text-sm font-medium text-red-800">
                                Yakin ingin menghapus {store.name}?
                            </span>
                            <Button
                                type="button"
                                variant="destructive"
                                onClick={deleteStore}
                                disabled={form.processing}
                            >
                                {form.processing
                                    ? 'Menghapus…'
                                    : 'Ya, Hapus Permanen'}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setConfirmingDelete(false)}
                            >
                                Batal
                            </Button>
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}
