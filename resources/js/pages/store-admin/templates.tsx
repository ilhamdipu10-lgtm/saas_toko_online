import { Head, router, usePage } from '@inertiajs/react';
import { Check, ExternalLink, LayoutTemplate, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type {
    ManagedStore,
    StoreTemplateDefinition,
    StoreTemplateKey,
} from '@/types/store';

function TemplateWireframe({
    templateKey,
    accent,
    storeName,
}: {
    templateKey: StoreTemplateKey;
    accent: string;
    storeName: string;
}) {
    if (templateKey === 'minimalist') {
        return (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#FAFAF9] p-3">
                {/* Clean single-row header */}
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <div className="flex items-center gap-1.5">
                        <span
                            className="size-3 rounded-full"
                            style={{ backgroundColor: accent }}
                        />
                        <span className="truncate text-[10px] font-semibold tracking-tight text-slate-800">
                            {storeName}
                        </span>
                    </div>
                    <div className="flex gap-1">
                        <span className="h-2 w-7 rounded bg-slate-200" />
                        <span className="h-2 w-4 rounded bg-slate-300" />
                    </div>
                </div>
                {/* Editorial hero */}
                <div className="my-2.5 rounded-lg border border-slate-200 bg-white px-3 py-3 text-center">
                    <div className="mx-auto h-1.5 w-10 rounded bg-slate-300" />
                    <div className="mx-auto mt-1.5 h-2.5 w-28 rounded bg-slate-800" />
                    <div
                        className="mx-auto mt-2 h-3.5 w-16 rounded-full"
                        style={{ backgroundColor: accent }}
                    />
                </div>
                {/* 3-col gallery cards */}
                <div className="grid grid-cols-3 gap-2">
                    {[0, 1, 2].map((idx) => (
                        <div
                            key={idx}
                            className="rounded-lg border border-slate-200 bg-white p-1.5"
                        >
                            <div className="aspect-[4/3] rounded bg-slate-100" />
                            <div className="mt-1.5 h-1.5 w-4/5 rounded bg-slate-300" />
                            <div className="mt-1 h-1.5 w-1/2 rounded bg-slate-200" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (templateKey === 'catalog') {
        return (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#FFFDF9] p-3">
                {/* Store Identity Card */}
                <div className="flex items-center justify-between rounded-lg border border-amber-200/80 bg-white px-2.5 py-2">
                    <div className="flex items-center gap-2">
                        <span
                            className="size-5 rounded-md"
                            style={{ backgroundColor: accent }}
                        />
                        <div>
                            <div className="h-2 w-20 rounded bg-slate-800" />
                            <div className="mt-1 h-1.5 w-14 rounded bg-slate-300" />
                        </div>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700">
                        Buka
                    </span>
                </div>
                {/* Category pills */}
                <div className="my-2 flex gap-1.5">
                    <span
                        className="h-3.5 w-12 rounded-full"
                        style={{ backgroundColor: accent }}
                    />
                    <span className="h-3.5 w-11 rounded-full bg-slate-200" />
                    <span className="h-3.5 w-11 rounded-full bg-slate-200" />
                </div>
                {/* Menu list rows */}
                <div className="space-y-1.5">
                    {[0, 1, 2].map((idx) => (
                        <div
                            key={idx}
                            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-1.5"
                        >
                            <div className="size-7 shrink-0 rounded bg-slate-100" />
                            <div className="min-w-0 flex-1 space-y-1">
                                <div className="h-2 w-20 rounded bg-slate-700" />
                                <div className="h-1.5 w-12 rounded bg-slate-300" />
                            </div>
                            <span
                                className="h-4 w-8 shrink-0 rounded"
                                style={{ backgroundColor: accent }}
                            />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // Default: marketplace
    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-3">
            {/* Header + search */}
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                <span
                    className="size-4 rounded"
                    style={{ backgroundColor: accent }}
                />
                <div className="h-4 flex-1 rounded-md bg-slate-100" />
                <span
                    className="h-4 w-8 rounded"
                    style={{ backgroundColor: accent }}
                />
            </div>
            {/* Hero mosaic */}
            <div className="my-2 grid grid-cols-3 gap-1.5">
                <div
                    className="col-span-2 h-14 rounded-lg p-2"
                    style={{ backgroundColor: accent }}
                >
                    <div className="h-1.5 w-12 rounded bg-amber-300" />
                    <div className="mt-1.5 h-2 w-20 rounded bg-white/90" />
                    <div className="mt-2 h-2.5 w-10 rounded bg-white" />
                </div>
                <div className="grid gap-1.5">
                    <div className="rounded bg-amber-100" />
                    <div className="rounded bg-slate-800" />
                </div>
            </div>
            {/* Flash sale + 4-col grid */}
            <div className="mb-1.5 flex items-center gap-1">
                <span className="h-2 w-12 rounded bg-red-500" />
                <span className="h-2 w-5 rounded bg-red-100" />
            </div>
            <div className="grid grid-cols-4 gap-1.5">
                {[0, 1, 2, 3].map((idx) => (
                    <div
                        key={idx}
                        className="rounded border border-slate-200 p-1"
                    >
                        <div className="aspect-square rounded bg-slate-100" />
                        <div className="mt-1 h-1.5 w-full rounded bg-slate-300" />
                        <div className="mt-1 h-1.5 w-2/3 rounded bg-red-400" />
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function StoreTemplates() {
    const page = usePage();
    const store = page.props.store as ManagedStore;
    const templates =
        (page.props.templates as StoreTemplateDefinition[] | undefined) ?? [];
    const currentTemplate =
        (page.props.currentTemplate as StoreTemplateKey | undefined) ??
        'marketplace';
    const primaryColor =
        (page.props.primaryColor as string | undefined) ?? '#0077FF';

    const [submittingKey, setSubmittingKey] = useState<string | null>(null);

    const selectTemplate = (key: StoreTemplateKey) => {
        if (key === currentTemplate || submittingKey !== null) {
            return;
        }

        setSubmittingKey(key);
        router.put(
            `/stores/${store.id}/templates`,
            { template: key },
            {
                preserveScroll: true,
                onFinish: () => setSubmittingKey(null),
            },
        );
    };

    return (
        <>
            <Head title={`Template Etalase — ${store.name}`} />
            <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
                            <LayoutTemplate className="size-6 text-blue-600" />
                            Template Etalase
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Pilih tampilan toko yang paling cocok untuk
                            bisnismu. Mengganti template tidak akan menghapus
                            produk, kategori, atau pesananmu.
                        </p>
                    </div>
                    <Button variant="outline" asChild>
                        <a href={store.url} target="_blank" rel="noreferrer">
                            <ExternalLink className="size-4" />
                            Lihat Etalase Saat Ini
                        </a>
                    </Button>
                </div>

                <div className="grid gap-5 lg:grid-cols-3">
                    {templates.map((item) => {
                        const isActive = item.key === currentTemplate;
                        const isUpdating = submittingKey === item.key;

                        return (
                            <article
                                key={item.key}
                                className={cn(
                                    'flex flex-col rounded-2xl border bg-white p-5 transition-all',
                                    isActive
                                        ? 'border-blue-600 ring-2 ring-blue-600/15'
                                        : 'border-slate-200 hover:border-slate-300',
                                )}
                            >
                                <TemplateWireframe
                                    templateKey={item.key}
                                    accent={primaryColor}
                                    storeName={store.name}
                                />

                                <div className="mt-4 flex items-start justify-between gap-2">
                                    <div>
                                        <h2 className="text-lg font-bold text-slate-900">
                                            {item.name}
                                        </h2>
                                        <p className="mt-0.5 text-xs font-medium text-slate-500">
                                            Cocok untuk: {item.fit}
                                        </p>
                                    </div>
                                    <Badge
                                        variant={
                                            isActive ? 'default' : 'secondary'
                                        }
                                        className="shrink-0"
                                    >
                                        {isActive ? 'Aktif' : item.badge}
                                    </Badge>
                                </div>

                                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                                    {item.description}
                                </p>

                                <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
                                    {item.highlights.map((highlight) => (
                                        <li
                                            key={highlight}
                                            className="flex items-start gap-2"
                                        >
                                            <Sparkles className="mt-0.5 size-3.5 shrink-0 text-blue-600" />
                                            <span>{highlight}</span>
                                        </li>
                                    ))}
                                </ul>

                                <div className="mt-auto pt-5">
                                    <Button
                                        type="button"
                                        disabled={
                                            isActive || submittingKey !== null
                                        }
                                        variant={
                                            isActive ? 'secondary' : 'default'
                                        }
                                        className="w-full"
                                        onClick={() => selectTemplate(item.key)}
                                    >
                                        {isActive ? (
                                            <>
                                                <Check className="size-4" />
                                                Sedang Digunakan
                                            </>
                                        ) : isUpdating ? (
                                            'Menerapkan Template…'
                                        ) : (
                                            'Gunakan Template Ini'
                                        )}
                                    </Button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>
        </>
    );
}
