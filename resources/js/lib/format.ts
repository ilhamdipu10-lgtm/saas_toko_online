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

export function paymentMethodLabel(method: string | null | undefined): string {
    if (!method) {
        return '-';
    }

    const labels: Record<string, string> = {
        qris: 'QRIS',
        va: 'Virtual Account',
        ewallet: 'E-Wallet',
        bank_transfer: 'Transfer Bank',
        bca: 'VA BCA',
        bni: 'VA BNI',
        bri: 'VA BRI',
        mandiri: 'VA Mandiri',
        permata: 'VA Permata',
        cimb: 'VA CIMB Niaga',
        gopay: 'GoPay',
        shopeepay: 'ShopeePay',
        ovo: 'OVO',
        dana: 'DANA',
        credit_card: 'Kartu Kredit',
        cstore: 'Gerai Retail',
        virtual_account_bca: 'VA BCA',
        virtual_account_bri: 'VA BRI',
        virtual_account_bni: 'VA BNI',
        virtual_account_bank_mandiri: 'VA Mandiri',
        virtual_account_bank_permata: 'VA Permata',
        virtual_account_bank_cimb: 'VA CIMB Niaga',
        virtual_account_doku: 'VA DOKU',
        emoney_ovo: 'OVO',
        emoney_dana: 'DANA',
        emoney_shopee_pay: 'ShopeePay',
        emoney_shopeepay: 'ShopeePay',
        emoney_linkaja: 'LinkAja',
        emoney_doku: 'DOKU Wallet',
        online_to_offline_alfa: 'Alfamart/Alfa Group',
        online_to_offline_indomaret: 'Indomaret',
        jenius_pay: 'Jenius Pay',
    };

    return labels[method.toLowerCase()] ?? method.replaceAll('_', ' ');
}
