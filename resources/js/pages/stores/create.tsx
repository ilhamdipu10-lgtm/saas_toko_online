import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Check, Store } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { dashboard } from '@/routes';

export default function CreateStore() {
    const page = usePage();
    const suffix =
        (page.props.suffix as string | undefined) ?? 'saas-toko-online.test';
    const initialSubdomain =
        (page.props.initialSubdomain as string | null | undefined) ?? '';
    const form = useForm({
        name: '',
        subdomain: initialSubdomain,
        plan: 'standard',
        description: '',
    });

    const subdomain = form.data.subdomain
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '');
    const previewHost = `${subdomain || 'tokoku'}.${suffix}`;

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        form.transform((data) => ({ ...data, subdomain }));
        form.post('/stores');
    };

    return (
        <>
            <Head title="Buat Toko Baru" />
            <div className="mx-auto w-full max-w-2xl space-y-6 p-4 sm:p-6">
                <div>
                    <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight">
                        <span className="flex size-9 items-center justify-center rounded-lg bg-blue-600 text-white">
                            <Store className="size-5" />
                        </span>
                        Buat Toko Baru
                    </h1>
                    <p className="mt-2 text-sm leading-relaxed text-slate-500">
                        Database khusus dan subdomain untuk tokomu akan dibuat
                        otomatis. Kamu bisa langsung mengedit produk contohnya
                        sesudah toko jadi.
                    </p>
                </div>

                <form
                    onSubmit={submit}
                    className="space-y-6 rounded-xl border border-slate-200 bg-white p-6"
                    noValidate
                >
                    <div className="space-y-2">
                        <Label htmlFor="name">Nama Toko</Label>
                        <Input
                            id="name"
                            value={form.data.name}
                            onChange={(event) =>
                                form.setData('name', event.target.value)
                            }
                            placeholder="cth: Toko Berkah Nusantara"
                            required
                        />
                        {form.errors.name && (
                            <p className="text-sm text-red-600">
                                {form.errors.name}
                            </p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="subdomain">
                            Alamat Etalase (Subdomain)
                        </Label>
                        <div className="flex overflow-hidden rounded-md border border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/30">
                            <Input
                                id="subdomain"
                                value={form.data.subdomain}
                                onChange={(event) =>
                                    form.setData(
                                        'subdomain',
                                        event.target.value,
                                    )
                                }
                                placeholder="tokoku"
                                required
                                className="border-0 shadow-none focus-visible:ring-0"
                            />
                            <span className="flex shrink-0 items-center bg-slate-50 px-3 text-sm text-slate-500">
                                .{suffix}
                            </span>
                        </div>
                        <p className="text-xs text-slate-500">
                            Huruf kecil, angka, dan tanda hubung. Alamatmu
                            nanti:{' '}
                            <span className="font-medium text-slate-700">
                                {previewHost}
                            </span>
                        </p>
                        {form.errors.subdomain && (
                            <p className="text-sm text-red-600">
                                {form.errors.subdomain}
                            </p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label>Paket</Label>
                        <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/60 p-4">
                            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
                                <Check className="size-3.5" />
                            </span>
                            <div className="min-w-0">
                                <p className="font-semibold text-slate-900">
                                    Paket Standar — Rp19.900/bln
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                    Gratis 14 hari pertama. Setelah itu langganan
                                    Rp19.900 per 30 hari; etalase tetap aktif
                                    selama masa tenggang 3 hari sebelum
                                    ditangguhkan.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">
                            Deskripsi Singkat (opsional)
                        </Label>
                        <Textarea
                            id="description"
                            value={form.data.description}
                            onChange={(event) =>
                                form.setData('description', event.target.value)
                            }
                            placeholder="Ceritakan toko kamu dalam satu-dua kalimat…"
                            rows={3}
                        />
                        {form.errors.description && (
                            <p className="text-sm text-red-600">
                                {form.errors.description}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
                        <Button
                            type="submit"
                            disabled={form.processing}
                            size="lg"
                        >
                            {form.processing
                                ? 'Membuat toko…'
                                : 'Buat Toko Saya'}
                        </Button>
                        <Link
                            href={dashboard('saas-toko-online.test')}
                            className="text-sm font-medium text-slate-600 hover:text-slate-900"
                        >
                            Batal, kembali ke dashboard
                        </Link>
                    </div>
                </form>
            </div>
        </>
    );
}
