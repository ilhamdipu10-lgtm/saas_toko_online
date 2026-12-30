import { Head, Link, usePage } from '@inertiajs/react';
import {
    CreditCard,
    ExternalLink,
    Package,
    Plus,
    Settings2,
    ShieldCheck,
    ShoppingBag,
    Store,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';
import {
    PLAN_LABELS,
    SUBSCRIPTION_STATUS_CLASSES,
    type DashboardStore,
} from '@/types/store';

export default function Dashboard() {
    const page = usePage();
    const stores = (page.props.stores as DashboardStore[] | undefined) ?? [];
    const auth = page.props.auth as { user?: { is_admin?: boolean } } | undefined;
    const isAdmin = Boolean(auth?.user?.is_admin);

    const totalProducts = stores.reduce((sum, store) => sum + store.products_count, 0);
    const totalNewOrders = stores.reduce((sum, store) => sum + store.new_orders_count, 0);

    return (
        <>
            <Head title="Toko Saya" />
            <div className="space-y-6 p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Toko Saya</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Kelola semua toko yang kamu buat di platform Tokoku.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {isAdmin && (
                            <Button variant="outline" asChild>
                                <Link href="/admin/stores">
                                    <ShieldCheck className="size-4" />
                                    Panel Super Admin
                                </Link>
                            </Button>
                        )}
                        <Button asChild>
                            <Link href="/stores/create">
                                <Plus className="size-4" />
                                Buat Toko Baru
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-5">
                        <p className="text-sm text-slate-500">Total Toko</p>
                        <p className="mt-1 text-3xl font-bold">{stores.length}</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-5">
                        <p className="text-sm text-slate-500">Total Produk</p>
                        <p className="mt-1 text-3xl font-bold">{totalProducts}</p>
                    </div>
                    <div
                        className={`rounded-xl border p-5 ${
                            totalNewOrders > 0
                                ? 'border-amber-300 bg-amber-50'
                                : 'border-slate-200 bg-white'
                        }`}
                    >
                        <p className="text-sm text-slate-500">Pesanan Baru</p>
                        <p className="mt-1 text-3xl font-bold">{totalNewOrders}</p>
                        {totalNewOrders > 0 && (
                            <p className="mt-1 text-xs text-amber-700">
                                Ada pesanan yang menunggu diproses.
                            </p>
                        )}
                    </div>
                </div>

                {stores.length === 0 ? (
                    <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                        <span className="flex size-14 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                            <Store className="size-7" />
                        </span>
                        <h2 className="mt-4 text-lg font-semibold">Kamu belum punya toko</h2>
                        <p className="mt-1 max-w-md text-sm text-slate-500">
                            Buat toko pertamamu: pilih nama dan subdomain, kami buatkan database
                            khusus untuk tokomu dan siapkan etalase yang langsung bisa dibagikan.
                        </p>
                        <Button className="mt-6" asChild>
                            <Link href="/stores/create">
                                <Plus className="size-4" />
                                Buat Toko Pertama
                            </Link>
                        </Button>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {stores.map((store) => (
                            <article
                                key={store.id}
                                className="flex flex-col rounded-xl border border-slate-200 bg-white p-5"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <h2 className="truncate font-semibold">{store.name}</h2>
                                        <a
                                            href={store.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="mt-0.5 inline-flex max-w-full items-center gap-1 text-xs text-slate-500 hover:text-blue-700"
                                        >
                                            <span className="truncate">{store.domain}</span>
                                            <ExternalLink className="size-3 shrink-0" />
                                        </a>
                                    </div>
                                    <Badge variant="secondary" className="shrink-0">
                                        {PLAN_LABELS[store.plan] ?? store.plan}
                                    </Badge>
                                </div>

                                {store.description && (
                                    <p className="mt-3 line-clamp-2 text-sm text-slate-500">
                                        {store.description}
                                    </p>
                                )}

                                {store.subscription && (
                                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                                        <Badge
                                            variant="secondary"
                                            className={`border-0 ${SUBSCRIPTION_STATUS_CLASSES[store.subscription.status] ?? 'bg-slate-100 text-slate-700'}`}
                                        >
                                            {store.subscription.status_label}
                                        </Badge>
                                        <span
                                            className={
                                                store.subscription.is_accessible
                                                    ? 'text-slate-500'
                                                    : 'font-medium text-red-700'
                                            }
                                        >
                                            {store.subscription.status === 'trialing'
                                                ? `Trial tersisa ${store.subscription.days_left} hari`
                                                : store.subscription.is_accessible
                                                  ? `Aktif s.d. ${store.subscription.ends_at_label ?? '-'}`
                                                  : 'Etalase publik nonaktif'}
                                        </span>
                                    </div>
                                )}

                                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                                    <span className="inline-flex items-center gap-1.5">
                                        <Package className="size-3.5" />
                                        {store.products_count} produk
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <ShoppingBag className="size-3.5" />
                                        {store.orders_count} pesanan
                                    </span>
                                    {store.new_orders_count > 0 && (
                                        <span className="inline-flex items-center gap-1.5 font-medium text-amber-700">
                                            {store.new_orders_count} baru
                                        </span>
                                    )}
                                </div>

                                <div className="mt-5 flex flex-wrap gap-2 pt-1">
                                    <Button className="flex-1" asChild>
                                        <Link href={`/stores/${store.id}`}>
                                            <Settings2 className="size-4" />
                                            Kelola Toko
                                        </Link>
                                    </Button>
                                    <Button variant="outline" asChild>
                                        <Link href={`/stores/${store.id}/billing`}>
                                            <CreditCard className="size-4" />
                                            Langganan
                                        </Link>
                                    </Button>
                                    <Button variant="outline" asChild>
                                        <a href={store.url} target="_blank" rel="noreferrer">
                                            Etalase
                                        </a>
                                    </Button>
                                </div>

                                {store.created_at && (
                                    <p className="mt-3 text-[11px] text-slate-400">
                                        Dibuat {store.created_at}
                                    </p>
                                )}
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard('saas-toko-online.test'),
        },
    ],
};
