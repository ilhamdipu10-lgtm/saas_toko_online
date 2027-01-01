import { usePage } from '@inertiajs/react';
import { BookstoreHome } from '@/components/storefront/templates/bookstore-home';
import { CatalogHome } from '@/components/storefront/templates/catalog-home';
import { FootwearHome } from '@/components/storefront/templates/footwear-home';
import { MarketplaceHome } from '@/components/storefront/templates/marketplace-home';
import { MinimalistHome } from '@/components/storefront/templates/minimalist-home';
import type {
    StoreCategory,
    StoreProduct,
    TenantStoreInfo,
} from '@/types/store';

export default function StorefrontHome({
    products,
    categories,
    activeCategory,
    activePromo = false,
    search,
}: {
    products: StoreProduct[];
    categories: StoreCategory[];
    activeCategory: string | null;
    activePromo?: boolean;
    search: string;
}) {
    const page = usePage();
    const tenantStore = page.props.tenantStore as TenantStoreInfo | null;
    const template = tenantStore?.template ?? 'marketplace';

    if (template === 'minimalist') {
        return (
            <MinimalistHome
                products={products}
                categories={categories}
                activeCategory={activeCategory}
                activePromo={activePromo}
                search={search}
            />
        );
    }

    if (template === 'catalog') {
        return (
            <CatalogHome
                products={products}
                categories={categories}
                activeCategory={activeCategory}
                activePromo={activePromo}
                search={search}
            />
        );
    }

    if (template === 'sepatu') {
        return (
            <FootwearHome
                products={products}
                categories={categories}
                activeCategory={activeCategory}
                activePromo={activePromo}
                search={search}
            />
        );
    }

    if (template === 'mizanstore') {
        return (
            <BookstoreHome
                products={products}
                categories={categories}
                activeCategory={activeCategory}
                activePromo={activePromo}
                search={search}
            />
        );
    }

    return (
        <MarketplaceHome
            products={products}
            categories={categories}
            activeCategory={activeCategory}
            activePromo={activePromo}
            search={search}
        />
    );
}
