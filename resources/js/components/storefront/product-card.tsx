import { Link, useForm } from '@inertiajs/react';
import { ShoppingCart } from 'lucide-react';
import { ProductImage } from '@/components/storefront/product-image';
import { Badge } from '@/components/ui/badge';
import { discountPercent, formatRupiah } from '@/lib/format';
import type { StoreProduct } from '@/types/store';

export function ProductCard({
    product,
    accentColor = '#2563EB',
}: {
    product: StoreProduct;
    accentColor?: string;
}) {
    const form = useForm({ product_id: product.id, quantity: 1 });
    const discount = discountPercent(product.price, product.compare_at_price);
    const outOfStock = product.stock <= 0;

    return (
        <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow hover:shadow-md">
            <Link href={`/product/${product.slug}`} className="relative block">
                <ProductImage
                    src={product.image_url}
                    alt={product.name}
                    className="aspect-[4/3] w-full object-cover"
                />
                {product.badge && (
                    <Badge
                        className="absolute top-2 left-2 border-0 text-white"
                        style={{ backgroundColor: accentColor }}
                    >
                        {product.badge}
                    </Badge>
                )}
                {discount && (
                    <Badge className="absolute top-2 right-2 border-0 bg-red-600 text-white">
                        -{discount}%
                    </Badge>
                )}
                {outOfStock && (
                    <span className="absolute inset-0 flex items-center justify-center bg-white/70 text-sm font-semibold text-slate-700">
                        Stok Habis
                    </span>
                )}
            </Link>

            <div className="flex flex-1 flex-col gap-1.5 p-4">
                {product.category && (
                    <span className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                        {product.category.name}
                    </span>
                )}
                <Link
                    href={`/product/${product.slug}`}
                    className="line-clamp-2 min-h-10 text-sm leading-snug font-medium text-slate-900 hover:underline"
                >
                    {product.name}
                </Link>

                <div className="mt-auto pt-1">
                    {product.compare_at_price &&
                        product.compare_at_price > product.price && (
                            <span className="block text-xs text-slate-400 line-through">
                                {formatRupiah(product.compare_at_price)}
                            </span>
                        )}
                    <span className="block text-base font-bold text-slate-900">
                        {formatRupiah(product.price)}
                    </span>
                    <span className="text-xs text-slate-500">
                        {outOfStock
                            ? 'Stok habis'
                            : product.stock < 5
                              ? `Sisa ${product.stock} lagi`
                              : 'Stok tersedia'}
                    </span>
                </div>

                <button
                    type="button"
                    disabled={outOfStock || form.processing}
                    onClick={() => form.post('/cart/add', { preserveScroll: true })}
                    className="mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg text-sm font-medium text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
                    style={{ backgroundColor: accentColor }}
                >
                    <ShoppingCart className="size-4" />
                    {form.processing ? 'Menambahkan…' : 'Tambah ke Keranjang'}
                </button>
            </div>
        </article>
    );
}
