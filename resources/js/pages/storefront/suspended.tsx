import { Head, usePage } from '@inertiajs/react';
import { LockKeyhole } from 'lucide-react';

type TenantStore = {
    name: string;
    whatsapp: string | null;
};

export default function StorefrontSuspended() {
    const page = usePage();
    const store = (page.props.tenantStore as TenantStore | null | undefined) ?? {
        name: 'Toko',
        whatsapp: null,
    };
    const statusLabel = (page.props.subscriptionStatusLabel as string | undefined) ?? 'Tidak Aktif';

    return (
        <>
            <Head title={`${store.name} — Langganan Tidak Aktif`} />
            <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12 text-slate-900">
                <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-[0_18px_40px_-28px_rgba(15,23,42,0.35)]">
                    <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-amber-50 text-amber-700">
                        <LockKeyhole className="size-6" />
                    </span>
                    <p className="mt-5 text-xs font-semibold tracking-[0.14em] text-slate-400 uppercase">
                        {statusLabel}
                    </p>
                    <h1 className="mt-2 text-2xl font-bold tracking-tight">
                        Etalase {store.name} sedang tidak aktif
                    </h1>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                        Langganan toko ini sedang ditangguhkan, jadi etalase publik untuk sementara tidak
                        dapat diakses. Pemilik toko tetap bisa masuk ke dashboard untuk memperpanjang
                        langganan.
                    </p>
                    {store.whatsapp && (
                        <p className="mt-5 text-sm text-slate-500">
                            Butuh bantuan? Hubungi penjual di{' '}
                            <a
                                href={`https://wa.me/${store.whatsapp.replace(/[^0-9]/g, '')}`}
                                target="_blank"
                                rel="noreferrer"
                                className="font-medium text-emerald-700 hover:underline"
                            >
                                WhatsApp {store.whatsapp}
                            </a>
                        </p>
                    )}
                    <p className="mt-6 border-t border-slate-100 pt-5 text-xs text-slate-400">
                        Dibuat dengan Tokoku
                    </p>
                </div>
            </main>
        </>
    );
}
