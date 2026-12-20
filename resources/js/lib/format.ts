export function formatRupiah(value: number | null | undefined): string {
    if (value === null || value === undefined) {
        return 'Rp0';
    }

    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value);
}

export function formatDate(value: string | null | undefined): string {
    if (!value) {
        return '-';
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

export function formatDateTime(value: string | null | undefined): string {
    if (!value) {
        return '-';
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function discountPercent(
    price: number,
    compareAtPrice: number | null | undefined,
): number | null {
    if (!compareAtPrice || compareAtPrice <= price) {
        return null;
    }

    return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

export function whatsappLink(
    number: string | null | undefined,
    message: string,
): string | null {
    if (!number) {
        return null;
    }

    const normalized = number.replace(/[^0-9]/g, '').replace(/^0/, '62');

    return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
