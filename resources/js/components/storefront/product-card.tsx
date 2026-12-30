import { Link, useForm } from '@inertiajs/react';
import { Check, ShoppingCart } from 'lucide-react';
import { ProductImage } from '@/components/storefront/product-image';
import { discountPercent, formatRupiah } from '@/lib/format';
import type { StoreProduct } from '@/types/store';

export function ProductCard({
    product,
    accentColor = '#0F766E',
}: {
    product: StoreProduct;
    accentColor?: string;
}) {
    const form = useForm({ product_id: product.id, quantity: 1 });
    const discount = discountPercent(product.price, product.compare_at_price);
    const outOfStock = product.stock <= 0;

    return (
        <article className="group flex flex-col overflow-hidden rounded-xl border border-[#D8CFC0] bg-white transition-all hover:-translate-y-0.5 hover:border-[#181411] hover:shadow-[0_16px_32px_-20px_rgba(24,20,17,0.2)] dark:border-[#362E27] dark:bg-[#211C18] dark:hover:border-[#FBF8F3]/60">
            <Link href={`/product/${product.slug}`} className="relative block">
                <ProductImage
                    src={product.image_url}
                    alt={product.name}
                    className="aspect-[4/3] w-full bg-[#F4EDE2] object-cover dark:bg-[#1A1613]"
                />
                {product.badge && (
                    <span
                        className="absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-xs font-semibold text-white shadow-xs"
                        style={{ backgroundColor: accentColor }}
                    >
                        {product.badge}
                    </span>
                )}
                {discount && (
                    <span className="absolute top-2.5 right-2.5 rounded-full bg-[#9A3412] px-2.5 py-0.5 text-xs font-bold text-white tabular-nums shadow-xs">
                        -{discount}%
                    </span>
                )}
                {outOfStock && (
                    <span className="absolute inset-0 flex items-center justify-center bg-[#FBF8F3]/80 text-sm font-semibold text-[#4E453D] dark:bg-[#120F0D]/80 dark:text-[#D8CFC0]">
                        Stok Habis
                    </span>
                )}
            </Link>

            <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
                {product.category && (
                    <span className="text-xs font-semibold tracking-wider text-[#6B5F53] uppercase dark:text-[#A3988D]">
                        {product.category.name}
                    </span>
                )}
                <Link
                    href={`/product/${product.slug}`}
                    className="line-clamp-2 min-h-[2.6rem] font-display text-base leading-snug font-bold text-[#181411] hover:underline dark:text-[#FBF8F3]"
                >
                    {product.name}
                </Link>

                <div className="mt-auto border-t border-dashed border-[#E5DDD0] pt-3 dark:border-[#362E27]">
                    {product.compare_at_price &&
                        product.compare_at_price > product.price && (
                            <span className="block text-xs text-[#8B7F73] tabular-nums line-through">
                                {formatRupiah(product.compare_at_price)}
                            </span>
                        )}
                    <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display text-lg font-extrabold text-[#181411] tabular-nums dark:text-[#FBF8F3]">
                            {formatRupiah(product.price)}
                        </span>
                        <span className="text-xs text-[#6B5F53] tabular-nums dark:text-[#A3988D]">
                            {outOfStock
                                ? 'Habis'
                                : product.stock < 5
                                  ? `Sisa ${product.stock}`
                                  : 'Tersedia'}
                        </span>
                    </div>
                </div>

                <button
                    type="button"
                    disabled={outOfStock || form.processing}
                    onClick={() =>
                        form.post('/cart/add', { preserveScroll: true })
                    }
                    className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold whitespace-nowrap text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45 sm:h-10 sm:gap-2 sm:px-4 sm:text-sm"
                    style={{ backgroundColor: accentColor }}
                >
                    {form.recentlySuccessful ? (
                        <>
                            <Check className="size-4 shrink-0" />
                            <span>Ditambahkan</span>
                        </>
                    ) : (
                        <>
                            <ShoppingCart className="size-4 shrink-0" />
                            <span className="sm:hidden">
                                {form.processing ? 'Proses…' : 'Tambah'}
                            </span>
                            <span className="hidden sm:inline">
                                {form.processing
                                    ? 'Menambahkan…'
                                    : 'Tambah ke Keranjang'}
                            </span>
                        </>
                    )}
                </button>
            </div>
        </article>
    );
}
