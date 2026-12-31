import { Link, useForm } from '@inertiajs/react';
import { Check, ShoppingCart, Star } from 'lucide-react';
import { ProductImage } from '@/components/storefront/product-image';
import { discountPercent, formatRupiah } from '@/lib/format';
import type { StoreProduct } from '@/types/store';

export function ProductCard({
    product,
    accentColor = '#0077FF',
    compact = false,
}: {
    product: StoreProduct;
    accentColor?: string;
    compact?: boolean;
}) {
    const form = useForm({ product_id: product.id, quantity: 1 });
    const discount = discountPercent(product.price, product.compare_at_price);
    const outOfStock = product.stock <= 0;
    const ratingScore =
        product.id % 3 === 0 ? '4.9' : product.id % 2 === 0 ? '4.8' : '5';

    return (
        <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-[0_2px_8px_0_rgba(15,23,42,0.04)] transition-all hover:-translate-y-0.5 hover:border-[#0077FF]/50 hover:shadow-[0_10px_24px_-10px_rgba(0,119,255,0.18)] dark:border-[#242D3C] dark:bg-[#181F29] dark:hover:border-[#60A5FA]/50">
            <Link
                href={`/product/${product.slug}`}
                className="relative block bg-[#F8FAFC] dark:bg-[#11161F]"
            >
                <ProductImage
                    src={product.image_url}
                    alt={product.name}
                    className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                {product.badge && (
                    <span
                        className="absolute top-2 left-2 rounded-md px-2 py-0.5 text-xs font-bold text-white shadow-xs"
                        style={{ backgroundColor: accentColor }}
                    >
                        {product.badge}
                    </span>
                )}
                {outOfStock && (
                    <span className="absolute inset-0 flex items-center justify-center bg-white/80 text-xs font-semibold text-[#475569] dark:bg-[#0D1117]/80 dark:text-[#CBD5E1]">
                        Stok Habis
                    </span>
                )}
            </Link>

            <div className="flex flex-1 flex-col p-3">
                <Link
                    href={`/product/${product.slug}`}
                    className="line-clamp-2 min-h-[2.4rem] text-xs leading-snug font-semibold text-[#111827] hover:text-[#0077FF] sm:text-sm dark:text-[#F1F5F9] dark:hover:text-[#60A5FA]"
                >
                    {product.name}
                </Link>

                {!compact && (
                    <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
                        <span className="truncate">
                            {product.category?.name ?? 'Pilihan'}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-0.5 font-medium text-[#111827] tabular-nums dark:text-[#E2E8F0]">
                            <Star className="size-3.5 fill-[#FBBF24] text-[#FBBF24]" />
                            {ratingScore}
                        </span>
                    </div>
                )}

                <div className="mt-auto pt-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span
                            className={
                                discount
                                    ? 'font-display text-sm font-extrabold text-[#DC2626] tabular-nums sm:text-base dark:text-[#F87171]'
                                    : 'font-display text-sm font-extrabold text-[#111827] tabular-nums sm:text-base dark:text-white'
                            }
                        >
                            {formatRupiah(product.price)}
                        </span>
                        {discount && (
                            <span className="rounded bg-[#FEE2E2] px-1.5 py-0.5 text-xs font-bold text-[#DC2626] tabular-nums dark:bg-[#3A161A] dark:text-[#FCA5A5]">
                                -{discount}%
                            </span>
                        )}
                    </div>

                    {product.compare_at_price &&
                        product.compare_at_price > product.price && (
                            <span className="mt-0.5 block text-xs text-[#94A3B8] tabular-nums line-through">
                                {formatRupiah(product.compare_at_price)}
                            </span>
                        )}
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#F1F5F9] pt-2.5 dark:border-[#242D3C]">
                    <span className="truncate text-xs text-[#64748B] tabular-nums dark:text-[#94A3B8]">
                        {outOfStock ? 'Habis' : `Tersedia (${product.stock})`}
                    </span>
                    <button
                        type="button"
                        disabled={outOfStock || form.processing}
                        onClick={() =>
                            form.post('/cart/add', { preserveScroll: true })
                        }
                        aria-label={`Tambah ${product.name} ke keranjang`}
                        className="inline-flex h-8 shrink-0 items-center justify-center gap-1 rounded-lg bg-[#0077FF] px-2.5 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#005FCC] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                        {form.recentlySuccessful ? (
                            <>
                                <Check className="size-3.5 shrink-0" />
                                <span>Masuk</span>
                            </>
                        ) : (
                            <>
                                <ShoppingCart className="size-3.5 shrink-0" />
                                <span>{form.processing ? '…' : '+ Beli'}</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </article>
    );
}
