export type StoreCategory = {
    id: number;
    name: string;
    slug: string;
    description?: string | null;
    sort_order?: number;
    products_count?: number;
};

export type StoreProduct = {
    id: number;
    category_id?: number | null;
    name: string;
    slug: string;
    description?: string | null;
    price: number;
    compare_at_price?: number | null;
    stock: number;
    image_url?: string | null;
    badge?: string | null;
    is_active?: boolean;
    category?: StoreCategory | null;
};

export type ManagedStore = {
    id: string;
    name: string;
    plan: string;
    description: string | null;
    url: string;
    domain: string | null;
};

export type DashboardStore = ManagedStore & {
    products_count: number;
    orders_count: number;
    new_orders_count: number;
    created_at?: string | null;
};

export type TenantStoreInfo = {
    name: string;
    tagline: string | null;
    description: string | null;
    whatsapp: string | null;
    address: string | null;
    primary_color: string;
    plan: string | null;
};

export type CartItem = {
    product: {
        id: number;
        name: string;
        slug: string;
        price: number;
        stock: number;
        image_url: string | null;
        category: { name: string } | null;
    };
    quantity: number;
    subtotal: number;
};

export type StoreOrder = {
    id: number;
    code: string;
    customer_name: string;
    customer_phone: string;
    customer_address: string;
    notes?: string | null;
    payment_method: string;
    total_amount: number;
    status: string;
    created_at?: string | null;
    items_count?: number;
    items?: Array<{
        id: number;
        product_name: string;
        price: number;
        quantity: number;
        subtotal: number;
    }>;
};

export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type Paginated<T> = {
    data: T[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
};

export const PLAN_LABELS: Record<string, string> = {
    starter: 'Starter',
    pro: 'Pro',
    business: 'Business',
};

export const ORDER_STATUS_LABELS: Record<string, string> = {
    baru: 'Baru',
    diproses: 'Diproses',
    selesai: 'Selesai',
    batal: 'Batal',
};
