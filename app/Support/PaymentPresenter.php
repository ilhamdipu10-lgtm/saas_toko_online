<?php

namespace App\Support;

use App\Models\Payment;

class PaymentPresenter
{
    /**
     * @return array<string, mixed>
     */
    public static function from(Payment $payment): array
    {
        return [
            'id' => $payment->id,
            'order_id' => $payment->order_id,
            'amount' => $payment->amount,
            'currency' => $payment->currency,
            'status' => $payment->status,
            'status_label' => $payment->statusLabel(),
            'method' => $payment->method,
            'provider' => $payment->provider,
            'provider_transaction_id' => $payment->provider_transaction_id,
            'redirect_url' => $payment->redirect_url,
            'expires_at_label' => $payment->expires_at?->format('d M Y H:i'),
            'paid_at' => $payment->paid_at?->toIso8601String(),
            'paid_at_label' => $payment->paid_at?->format('d M Y H:i'),
            'created_at' => $payment->created_at?->toIso8601String(),
            'created_at_label' => $payment->created_at?->format('d M Y H:i'),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function forAdmin(Payment $payment): array
    {
        return [
            ...self::from($payment),
            'tenant_id' => $payment->tenant_id,
            'store_name' => $payment->tenant?->name,
            'store_domain' => $payment->tenant?->primaryDomain(),
            'owner_name' => $payment->tenant?->owner?->name,
            'owner_email' => $payment->tenant?->owner?->email,
        ];
    }
}
