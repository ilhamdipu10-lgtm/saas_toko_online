import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, MessageCircle, Minus, Plus, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { ProductCard } from '@/components/storefront/product-card';
import { ProductImage } from '@/components/storefront/product-image';
import { StorefrontLayout } from '@/components/storefront/storefront-layout';
import { Badge } from '@/components/ui/badge';
import { discountPercent, formatRupiah, whatsappLink } from '@/lib/format';
import type { StoreProduct, TenantStoreInfo } from '@/types/store';

export default function ProductDetail() {
    const page = usePage();
    const tenantStore = page.props.tenantStore as TenantStoreInfo | null;
    const product = page.props.product as StoreProduct;
    const relatedProducts = (page.props.relatedProducts as StoreProduct[] | undefined) ?? [];

    const [quantity, setQuantity] = useState(1);
    const accent = tenantStore?.primary_color ?? '#2563EB';
    const discount = discountPercent(product.price, product.compare_at_price);
    const outOfStock = product.stock <= 0;

    const form = useForm({ product_id: product.id, quantity: 1 });

    const addToCart = (thenGoToCart: boolean) => {
        form.transform(() => ({ product_id: product.id, quantity }));
        form.post('/cart/add', {
            preserveScroll: true,
            onSuccess: () => {
                if (thenGoToCart) {
                    router.visit('/cart');
                }
            },
        });
    };

    const waLink = whatsappLink(
        tenantStore?.whatsapp,
        `Halo ${tenantStore?.name ?? 'toko'}, saya tertarik dengan produk "${product.name}" seharga ${formatRupiah(product.price)}. Apakah stoknya tersedia?`,
    );

    return (
        <StorefrontLayout>
            <Head title={`${product.name} — ${tenantStore?.name ?? 'Toko'}`} />

            <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-10">
                <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
                >
                    <ArrowLeft className="size-4" />
                    Kembali ke katalog
                </Link>

                <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
                    <div className="relative">
                        <ProductImage
                            src={product.image_url}
                            alt={product.name}
                            className="aspect-[4/3] w-full rounded-2xl border border-slate-200 object-cover bg-white"
                        />
                        {product.badge && (
                            <Badge
                                className="absolute top-4 left-4 border-0 text-white"
                                style={{ backgroundColor: accent }}
                            >
                                {product.badge}
                            </Badge>
                        )}
                        {discount && (
                            <Badge className="absolute top-4 right-4 border-0 bg-red-600 text-white">
                                -{discount}%
                            </Badge>
                        )}
                    </div>

                    <div>
                        {product.category && (
                            <Link
                                href={`/?category=${product.category.slug}`}
                                className="text-sm font-medium tracking-wide uppercase hover:underline"
                                style={{ color: accent }}
                            >
                                {product.category.name}
                            </Link>
                        )}

                        <h1 className="mt-2 text-3xl font-bold tracking-tight text-balance">
                            {product.name}
                        </h1>

                        <div className="mt-4">
                            {product.compare_at_price != null &&
                                product.compare_at_price > product.price && (
                                    <span className="mr-2.5 text-base text-slate-400 line-through">
                                        {formatRupiah(product.compare_at_price)}
                                    </span>
                                )}
                            <span className="text-3xl font-bold">
                                {formatRupiah(product.price)}
                            </span>
                        </div>

                        <p className="mt-2 text-sm">
                            {outOfStock ? (
                                <span className="font-medium text-red-600">Stok habis</span>
                            ) : (
                                <span className="text-slate-500">
                                    Stok tersedia: <strong>{product.stock}</strong>
                                    {product.stock < 5 && (
                                        <span className="text-red-600"> — sisa sedikit, buruan!</span>
                                    )}
                                </span>
                            )}
                        </p>

                        {product.description && (
                            <p className="mt-5 leading-relaxed whitespace-pre-line text-slate-600">
                                {product.description}
                            </p>
                        )}

                        <div className="mt-7 flex flex-wrap items-center gap-3">
                            <div className="flex items-center rounded-lg border border-slate-300 bg-white">
                                <button
                                    type="button"
                                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                    disabled={quantity <= 1 || outOfStock}
                                    className="flex size-11 items-center justify-center rounded-l-lg hover:bg-slate-100 disabled:opacity-40"
                                    aria-label="Kurangi jumlah"
                                >
                                    <Minus className="size-4" />
                                </button>
                                <input
                                    type="number"
                                    min={1}
                                    max={product.stock || 1}
                                    value={quantity}
                                    onChange={(e) =>
                                        setQuantity(
                                            Math.max(
                                                1,
                                                Math.min(
                                                    product.stock || 1,
                                                    Number(e.target.value) || 1,
                                                ),
                                            ),
                                        )
                                    }
                                    className="w-14 border-x border-slate-200 py-2.5 text-center text-sm font-medium outline-none"
                                    aria-label="Jumlah"
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setQuantity((q) => Math.min(product.stock || 1, q + 1))
                                    }
                                    disabled={quantity >= product.stock || outOfStock}
                                    className="flex size-11 items-center justify-center rounded-r-lg hover:bg-slate-100 disabled:opacity-40"
                                    aria-label="Tambah jumlah"
                                >
                                    <Plus className="size-4" />
                                </button>
                            </div>

                            <button
                                type="button"
                                disabled={outOfStock || form.processing}
                                onClick={() => addToCart(false)}
                                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:px-6"
                                style={{ backgroundColor: accent }}
                            >
                                <ShoppingCart className="size-4.5" />
                                {form.processing ? 'Menambahkan…' : 'Tambah ke Keranjang'}
                            </button>

                            <button
                                type="button"
                                disabled={outOfStock || form.processing}
                                onClick={() => addToCart(true)}
                                className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-medium hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Beli Sekarang
                            </button>
                        </div>

                        {form.errors.quantity && (
                            <p className="mt-3 text-sm text-red-600">{form.errors.quantity}</p>
                        )}
                        {form.errors.product_id && (
                            <p className="mt-3 text-sm text-red-600">{form.errors.product_id}</p>
                        )}

                        {waLink && (
                            <a
                                href={waLink}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:underline"
                            >
                                <MessageCircle className="size-4" />
                                Tanya produk ini via WhatsApp
                            </a>
                        )}
                    </div>
                </div>

                {relatedProducts.length > 0 && (
                    <section className="mt-16 border-t border-slate-200 pt-10">
                        <h2 className="text-xl font-bold">Produk Lainnya</h2>
                        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
                            {relatedProducts.map((item) => (
                                <ProductCard key={item.id} product={item} accentColor={accent} />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </StorefrontLayout>
    );
}
