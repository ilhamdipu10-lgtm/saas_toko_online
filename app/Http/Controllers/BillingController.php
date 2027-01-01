<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\Tenant;
use App\Services\DokuGateway;
use App\Services\SubscriptionService;
use App\Support\StorePresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;
use Throwable;

class BillingController extends Controller
{
    public function __construct(
        private readonly SubscriptionService $subscriptions,
        private readonly DokuGateway $gateway,
    ) {}

    public function show(Request $request, string $centralHost, Tenant $tenant): Response
    {
        $subscription = $this->subscriptions->ensureForTenant($tenant);

        $pending = $subscription->payments()
            ->where('status', Payment::STATUS_PENDING)
            ->where('provider', 'doku')
            ->latest()
            ->first();

        if ($pending !== null && $this->gateway->isConfigured()) {
            $this->reconcilePendingPayment($pending);
            $subscription->refresh();
        }

        $payments = $subscription->payments()
            ->latest()
            ->limit(20)
            ->get()
            ->map(fn (Payment $payment): array => [
                'id' => $payment->id,
                'order_id' => $payment->order_id,
                'amount' => $payment->amount,
                'currency' => $payment->currency,
                'status' => $payment->status,
                'status_label' => $payment->statusLabel(),
                'method' => $payment->method,
                'paid_at' => $payment->paid_at?->toIso8601String(),
                'paid_at_label' => $payment->paid_at?->format('d M Y H:i'),
                'created_at' => $payment->created_at?->toIso8601String(),
                'created_at_label' => $payment->created_at?->format('d M Y H:i'),
            ])
            ->all();

        $pending = $subscription->payments()
            ->where('status', Payment::STATUS_PENDING)
            ->whereNotNull('redirect_url')
            ->where('expires_at', '>', now())
            ->latest()
            ->first();

        return Inertia::render('store-admin/billing', [
            'store' => StorePresenter::from($tenant),
            'subscription' => $subscription->toSummary(),
            'plan' => [
                'code' => config('billing.plan.code'),
                'name' => config('billing.plan.name'),
                'price' => (int) config('billing.plan.price'),
                'currency' => config('billing.plan.currency'),
                'interval_days' => (int) config('billing.plan.interval_days'),
                'trial_days' => (int) config('billing.trial_days'),
                'grace_days' => (int) config('billing.grace_days'),
            ],
            'payments' => $payments,
            'pendingPayment' => $pending !== null ? [
                'order_id' => $pending->order_id,
                'redirect_url' => $pending->redirect_url,
                'expires_at' => $pending->expires_at?->toIso8601String(),
            ] : null,
            'dokuConfigured' => $this->gateway->isConfigured(),
        ]);
    }

    public function checkout(Request $request, string $centralHost, Tenant $tenant): SymfonyResponse|RedirectResponse
    {
        $subscription = $this->subscriptions->ensureForTenant($tenant);

        if (! $this->gateway->isConfigured()) {
            return back()->with('error', 'Pembayaran online belum dikonfigurasi di server ini. Hubungi admin Tokoku.');
        }

        $pending = $subscription->payments()
            ->where('status', Payment::STATUS_PENDING)
            ->whereNotNull('redirect_url')
            ->where('expires_at', '>', now())
            ->latest()
            ->first();

        if ($pending !== null) {
            return Inertia::location((string) $pending->redirect_url);
        }

        $payment = Payment::create([
            'subscription_id' => $subscription->id,
            'tenant_id' => $tenant->id,
            'provider' => 'doku',
            'order_id' => 'SUB-'.strtoupper(Str::random(20)),
            'amount' => (int) config('billing.plan.price', 19900),
            'currency' => (string) config('billing.plan.currency', 'IDR'),
            'status' => Payment::STATUS_PENDING,
            'expires_at' => now()->addDay(),
        ]);

        try {
            $transaction = $this->gateway->createCheckoutPayment($payment, $tenant, $request->user());
            $payment->forceFill([
                'checkout_id' => $transaction['checkout_id'],
                'redirect_url' => $transaction['redirect_url'],
                'expires_at' => now()->addDay(),
            ])->save();
        } catch (Throwable $e) {
            report($e);
            $payment->forceFill(['status' => Payment::STATUS_FAILED])->save();

            return back()->with('error', 'Gagal membuat transaksi pembayaran. Silakan coba beberapa saat lagi.');
        }

        return Inertia::location((string) $payment->redirect_url);
    }

    public function sync(Request $request, string $centralHost, Tenant $tenant): RedirectResponse
    {
        $subscription = $this->subscriptions->ensureForTenant($tenant);

        if (! $this->gateway->isConfigured()) {
            return back()->with('error', 'DOKU belum dikonfigurasi di server ini.');
        }

        $pending = $subscription->payments()
            ->where('status', Payment::STATUS_PENDING)
            ->where('provider', 'doku')
            ->latest()
            ->first();

        if ($pending === null) {
            return back()->with('success', 'Tidak ada transaksi tertunda yang perlu diperiksa.');
        }

        $outcome = $this->reconcilePendingPayment($pending);

        return match ($outcome) {
            Payment::STATUS_PAID => back()->with('success', 'Pembayaran berhasil dikonfirmasi! Masa aktif toko telah diperpanjang.'),
            Payment::STATUS_EXPIRED => back()->with('error', 'Transaksi pembayaran sudah kedaluwarsa. Silakan buat pembayaran baru.'),
            default => back()->with('error', 'Status di DOKU masih menunggu penyelesaian atau belum dapat diverifikasi.'),
        };
    }

    private function reconcilePendingPayment(Payment $payment): ?string
    {
        try {
            $payload = $this->gateway->fetchOrderStatus($payment);
        } catch (Throwable) {
            return null;
        }

        if ($payload === null) {
            return null;
        }

        $invoiceNumber = $payload['order']['invoice_number'] ?? null;
        $receivedAmount = $payload['order']['amount'] ?? null;

        if (
            ! is_string($invoiceNumber)
            || $invoiceNumber !== $payment->order_id
            || ! is_numeric($receivedAmount)
            || abs((float) $receivedAmount - $payment->amount) > 0.01
        ) {
            return null;
        }

        $transactionStatus = strtoupper(trim(is_string($payload['transaction']['status'] ?? null) ? $payload['transaction']['status'] : ''));
        $orderStatus = strtoupper(trim(is_string($payload['order']['status'] ?? null) ? $payload['order']['status'] : ''));

        if ($transactionStatus === 'SUCCESS') {
            $this->subscriptions->markPaid($payment, $payload);

            return Payment::STATUS_PAID;
        }

        if ($orderStatus === 'ORDER_EXPIRED' || $transactionStatus === 'EXPIRED') {
            $this->subscriptions->markUnsuccessful($payment, Payment::STATUS_EXPIRED, $payload);

            return Payment::STATUS_EXPIRED;
        }

        return Payment::STATUS_PENDING;
    }
}
