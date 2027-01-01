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

export type SubscriptionStatus =
    | 'trialing'
    | 'active'
    | 'past_due'
    | 'suspended'
    | 'cancelled';

export type StoreSubscriptionSummary = {
    status: SubscriptionStatus;
    status_label: string;
    plan: string;
    price: number;
    currency: string;
    trial_ends_at: string | null;
    ends_at: string | null;
    ends_at_label: string | null;
    grace_ends_at: string | null;
    grace_ends_at_label: string | null;
    days_left: number;
    is_accessible: boolean;
};

export type StorePayment = {
    id: number;
    order_id: string;
    amount: number;
    currency: string;
    status: string;
    status_label: string;
    method: string | null;
    provider?: string;
    provider_transaction_id?: string | null;
    redirect_url?: string | null;
    expires_at_label?: string | null;
    paid_at: string | null;
    paid_at_label: string | null;
    created_at: string | null;
    created_at_label: string | null;
};

export type AdminPayment = StorePayment & {
    tenant_id: string;
    store_name: string | null;
    store_domain: string | null;
    owner_name: string | null;
    owner_email: string | null;
};

export type ManagedStore = {
    id: string;
    name: string;
    plan: string;
    description: string | null;
    url: string;
    domain: string | null;
    subscription?: StoreSubscriptionSummary;
};

export type StoreTemplateKey =
    | 'marketplace'
    | 'minimalist'
    | 'catalog'
    | 'sepatu'
    | 'mizanstore';

export type StoreTemplateDefinition = {
    key: StoreTemplateKey;
    name: string;
    badge: string;
    fit: string;
    description: string;
    highlights: string[];
    recommended_color: string;
};

export type DashboardStore = ManagedStore & {
    template?: StoreTemplateKey;
    template_name?: string;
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
    template?: StoreTemplateKey;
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
    standard: 'Standar',
};

export const SUBSCRIPTION_STATUS_CLASSES: Record<string, string> = {
    trialing: 'bg-sky-100 text-sky-800',
    active: 'bg-emerald-100 text-emerald-800',
    past_due: 'bg-amber-100 text-amber-800',
    suspended: 'bg-red-100 text-red-800',
    cancelled: 'bg-slate-100 text-slate-700',
};

export const PAYMENT_STATUS_CLASSES: Record<string, string> = {
    paid: 'bg-emerald-100 text-emerald-800',
    pending: 'bg-amber-100 text-amber-800',
    failed: 'bg-red-100 text-red-800',
    expired: 'bg-slate-100 text-slate-700',
};

export const ORDER_STATUS_LABELS: Record<string, string> = {
    baru: 'Baru',
    diproses: 'Diproses',
    selesai: 'Selesai',
    batal: 'Batal',
};
