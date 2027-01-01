<?php

namespace App\Services;

use App\Models\Payment;
use App\Models\Subscription;
use App\Models\Tenant;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;

class SubscriptionService
{
    public function ensureForTenant(Tenant $tenant): Subscription
    {
        return Subscription::query()->firstOrCreate(
            ['tenant_id' => $tenant->id],
            $this->trialAttributes(),
        );
    }

    public function startTrial(Tenant $tenant): Subscription
    {
        return $this->ensureForTenant($tenant);
    }

    /**
     * Mark a payment as paid and extend the subscription period exactly once.
     *
     * @param  array<string, mixed>  $payload
     */
    public function markPaid(Payment $payment, array $payload = []): bool
    {
        $connection = (new Subscription)->getConnectionName();

        return DB::connection($connection)->transaction(function () use ($payment, $payload): bool {
            $lockedPayment = Payment::query()->whereKey($payment->getKey())->lockForUpdate()->firstOrFail();

            if ($lockedPayment->status === Payment::STATUS_PAID) {
                return false;
            }

            $subscription = Subscription::query()
                ->whereKey($lockedPayment->subscription_id)
                ->lockForUpdate()
                ->firstOrFail();

            $lockedPayment->forceFill([
                'status' => Payment::STATUS_PAID,
                'paid_at' => now(),
                'provider_transaction_id' => $this->providerTransactionId($payload, $lockedPayment),
                'method' => $this->paymentMethod($payload, $lockedPayment),
                'raw_payload' => $payload !== [] ? $payload : $lockedPayment->raw_payload,
            ])->save();

            $base = $this->renewalBase($subscription);
            $intervalDays = (int) config('billing.plan.interval_days', 30);

            $subscription->forceFill([
                'status' => Subscription::STATUS_ACTIVE,
                'ends_at' => $base->addDays($intervalDays),
                'grace_ends_at' => null,
                'cancelled_at' => null,
                'reminder_h3_sent_at' => null,
                'reminder_h0_sent_at' => null,
            ])->save();

            return true;
        });
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    public function markUnsuccessful(Payment $payment, string $status, array $payload = []): bool
    {
        $connection = (new Subscription)->getConnectionName();

        return DB::connection($connection)->transaction(function () use ($payment, $status, $payload): bool {
            $lockedPayment = Payment::query()->whereKey($payment->getKey())->lockForUpdate()->firstOrFail();

            if ($lockedPayment->status !== Payment::STATUS_PENDING) {
                return false;
            }

            $lockedPayment->forceFill([
                'status' => $status,
                'raw_payload' => $payload !== [] ? $payload : $lockedPayment->raw_payload,
            ])->save();

            return true;
        });
    }

    public function extendManually(Subscription $subscription, ?int $days = null): Subscription
    {
        $days ??= (int) config('billing.plan.interval_days', 30);
        $now = now();
        $base = $subscription->ends_at !== null && $subscription->ends_at->isFuture()
            ? $subscription->ends_at->copy()
            : $now->copy();

        $subscription->forceFill([
            'status' => Subscription::STATUS_ACTIVE,
            'ends_at' => $base->addDays($days),
            'grace_ends_at' => null,
            'cancelled_at' => null,
            'reminder_h3_sent_at' => null,
            'reminder_h0_sent_at' => null,
        ])->save();

        return $subscription->refresh();
    }

    public function activate(Subscription $subscription): Subscription
    {
        if ($subscription->ends_at === null || ! $subscription->ends_at->isFuture()) {
            return $this->extendManually($subscription);
        }

        $subscription->forceFill([
            'status' => Subscription::STATUS_ACTIVE,
            'grace_ends_at' => null,
            'cancelled_at' => null,
        ])->save();

        return $subscription->refresh();
    }

    public function suspend(Subscription $subscription): Subscription
    {
        $subscription->forceFill(['status' => Subscription::STATUS_SUSPENDED])->save();

        return $subscription->refresh();
    }

    private function renewalBase(Subscription $subscription): CarbonInterface
    {
        if (
            $subscription->status === Subscription::STATUS_TRIALING
            && $subscription->trial_ends_at !== null
            && $subscription->trial_ends_at->isFuture()
            && ($subscription->ends_at === null || $subscription->trial_ends_at->greaterThan($subscription->ends_at))
        ) {
            return $subscription->trial_ends_at->copy();
        }

        if ($subscription->ends_at !== null && $subscription->ends_at->isFuture()) {
            return $subscription->ends_at->copy();
        }

        return now();
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    private function providerTransactionId(array $payload, Payment $payment): ?string
    {
        $nested = $payload['transaction']['original_request_id'] ?? null;

        if (is_scalar($nested) && (string) $nested !== '') {
            return (string) $nested;
        }

        foreach (['trx_id', 'transaction_id'] as $key) {
            $value = $payload[$key] ?? null;

            if (is_scalar($value) && (string) $value !== '') {
                return (string) $value;
            }
        }

        return $payment->provider_transaction_id;
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    private function paymentMethod(array $payload, Payment $payment): ?string
    {
        foreach ([
            $payload['channel']['id'] ?? null,
            $payload['channel']['name'] ?? null,
            $payload['transaction']['payment_channel'] ?? null,
            $payload['service']['id'] ?? null,
        ] as $nested) {
            if (is_string($nested) && trim($nested) !== '') {
                return strtolower(trim($nested));
            }
        }

        foreach (['channel', 'via', 'payment_type'] as $key) {
            $value = $payload[$key] ?? null;

            if (is_string($value) && trim($value) !== '') {
                return strtolower(trim($value));
            }
        }

        return $payment->method;
    }

    /**
     * @return array<string, mixed>
     */
    private function trialAttributes(): array
    {
        $endsAt = now()->addDays((int) config('billing.trial_days', 14));

        return [
            'plan' => (string) config('billing.plan.code', 'standard'),
            'status' => Subscription::STATUS_TRIALING,
            'price' => (int) config('billing.plan.price', 19900),
            'currency' => (string) config('billing.plan.currency', 'IDR'),
            'trial_ends_at' => $endsAt,
            'ends_at' => $endsAt,
        ];
    }
}
