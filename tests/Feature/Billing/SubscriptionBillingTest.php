<?php

use App\Mail\SubscriptionReminderMail;
use App\Models\Payment;
use App\Models\Subscription;
use App\Models\Tenant;
use App\Models\User;
use App\Services\TenantStoreSeeder;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;

function makeBillingTenant(User $owner, string $subdomain): Tenant
{
    $tenant = Tenant::create([
        'owner_id' => $owner->id,
        'name' => 'Toko Uji '.ucfirst($subdomain),
        'plan' => 'standard',
        'description' => 'Toko untuk pengujian billing',
    ]);
    $tenant->createDomain(['domain' => $subdomain.'.'.config('tenancy.domain_suffix')]);
    app(TenantStoreSeeder::class)->seed($tenant, 'starter');

    return $tenant;
}

function cleanupBillingTenant(Tenant $tenant): void
{
    if (function_exists('tenancy') && tenancy()->initialized) {
        tenancy()->end();
    }

    $tenant->delete();
}

function midtransSignature(string $orderId, string $statusCode, string $grossAmount, string $serverKey): string
{
    return hash('sha512', $orderId.$statusCode.$grossAmount.$serverKey);
}

/**
 * @param  array<string, mixed>  $overrides
 */
function createPendingPayment(Subscription $subscription, array $overrides = []): Payment
{
    return Payment::create([
        'subscription_id' => $subscription->id,
        'tenant_id' => $subscription->tenant_id,
        'provider' => 'midtrans',
        'order_id' => 'SUB-TEST-'.strtoupper(bin2hex(random_bytes(5))),
        'amount' => 19900,
        'currency' => 'IDR',
        'status' => Payment::STATUS_PENDING,
        'expires_at' => now()->addDay(),
        ...$overrides,
    ]);
}

/**
 * @return array<string, string>
 */
function midtransWebhookPayload(Payment $payment, string $serverKey, string $transactionStatus = 'settlement', string $grossAmount = '19900.00'): array
{
    $statusCode = '200';

    return [
        'order_id' => $payment->order_id,
        'status_code' => $statusCode,
        'gross_amount' => $grossAmount,
        'transaction_status' => $transactionStatus,
        'transaction_id' => 'trx-'.$payment->order_id,
        'payment_type' => 'qris',
        'fraud_status' => 'accept',
        'signature_key' => midtransSignature($payment->order_id, $statusCode, $grossAmount, $serverKey),
    ];
}

afterEach(function (): void {
    if (function_exists('tenancy') && tenancy()->initialized) {
        tenancy()->end();
    }
});

test('new store starts a 14 day trial and storefront is accessible', function () {
    $this->travelTo(Carbon::parse('2026-12-30 10:00:00'));

    $owner = User::factory()->create();
    $tenant = makeBillingTenant($owner, 'trial-uji');

    try {
        $subscription = $tenant->subscription()->firstOrFail();

        expect($subscription->status)->toBe(Subscription::STATUS_TRIALING)
            ->and($subscription->plan)->toBe('standard')
            ->and($subscription->price)->toBe(19900)
            ->and($subscription->trial_ends_at?->equalTo(now()->addDays(14)))->toBeTrue()
            ->and($subscription->ends_at?->equalTo(now()->addDays(14)))->toBeTrue()
            ->and($subscription->isStorefrontAccessible())->toBeTrue();

        $host = 'trial-uji.'.config('tenancy.domain_suffix');
        $this->get('http://'.$host.'/')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('storefront/home'));
    } finally {
        cleanupBillingTenant($tenant);
    }
});

test('user creating a store via form gets a trial subscription', function () {
    $this->travelTo(Carbon::parse('2026-12-30 10:00:00'));

    $user = User::factory()->create();
    $this->actingAs($user);

    $this->post(route('stores.store'), [
        'name' => 'Toko Trial Form',
        'subdomain' => 'toko-trial-form',
        'plan' => 'standard',
    ])->assertRedirect(route('dashboard'));

    $host = 'toko-trial-form.'.config('tenancy.domain_suffix');
    $tenant = Tenant::query()
        ->whereHas('domains', fn ($query) => $query->where('domain', $host))
        ->firstOrFail();

    try {
        $subscription = $tenant->subscription()->firstOrFail();

        expect($subscription->status)->toBe(Subscription::STATUS_TRIALING)
            ->and($subscription->ends_at?->equalTo(now()->addDays(14)))->toBeTrue();
    } finally {
        $tenant->delete();
    }
});

test('checkout creates a snap transaction and redirects to midtrans', function () {
    $this->travelTo(Carbon::parse('2026-12-30 10:00:00'));
    config()->set('billing.midtrans.server_key', 'test-server-key');

    Http::preventStrayRequests();
    Http::fake([
        'https://app.sandbox.midtrans.com/snap/v1/transactions' => Http::response([
            'token' => 'snap-token-123',
            'redirect_url' => 'https://app.sandbox.midtrans.com/snap/v2/vtweb/snap-token-123',
        ], 201),
    ]);

    $owner = User::factory()->create();
    $tenant = makeBillingTenant($owner, 'checkout-billing');

    try {
        $this->actingAs($owner)
            ->post(route('stores.billing.checkout', $tenant))
            ->assertRedirect('https://app.sandbox.midtrans.com/snap/v2/vtweb/snap-token-123');

        $payment = Payment::query()->where('tenant_id', $tenant->id)->firstOrFail();

        expect($payment->status)->toBe(Payment::STATUS_PENDING)
            ->and($payment->amount)->toBe(19900)
            ->and($payment->snap_token)->toBe('snap-token-123')
            ->and($payment->redirect_url)->toBe('https://app.sandbox.midtrans.com/snap/v2/vtweb/snap-token-123');

        Http::assertSent(fn (ClientRequest $request): bool => $request->url() === 'https://app.sandbox.midtrans.com/snap/v1/transactions'
            && $request['transaction_details']['order_id'] === $payment->order_id
            && $request['transaction_details']['gross_amount'] === 19900);
    } finally {
        cleanupBillingTenant($tenant);
    }
});

test('checkout returns an error and creates no payment when midtrans is not configured', function () {
    config()->set('billing.midtrans.server_key', null);

    $owner = User::factory()->create();
    $tenant = makeBillingTenant($owner, 'checkout-unconfigured');

    try {
        $this->actingAs($owner)
            ->from(route('stores.billing.show', $tenant))
            ->post(route('stores.billing.checkout', $tenant))
            ->assertRedirect(route('stores.billing.show', $tenant))
            ->assertSessionHas('error');

        expect(Payment::query()->where('tenant_id', $tenant->id)->count())->toBe(0);
    } finally {
        cleanupBillingTenant($tenant);
    }
});

test('settlement webhook marks payment paid and extends from the current active period', function () {
    $this->travelTo(Carbon::parse('2026-12-30 10:00:00'));
    config()->set('billing.midtrans.server_key', 'test-server-key');

    $owner = User::factory()->create();
    $tenant = makeBillingTenant($owner, 'webhook-extend');

    try {
        $subscription = $tenant->subscription()->firstOrFail();
        $currentEnd = now()->addDays(10);
        $subscription->forceFill([
            'status' => Subscription::STATUS_ACTIVE,
            'ends_at' => $currentEnd,
            'grace_ends_at' => null,
        ])->save();

        $payment = createPendingPayment($subscription);

        $this->postJson(route('webhooks.midtrans'), midtransWebhookPayload($payment, 'test-server-key'))
            ->assertOk()
            ->assertJson(['status' => 'ok']);

        $payment->refresh();
        $subscription->refresh();

        expect($payment->status)->toBe(Payment::STATUS_PAID)
            ->and($payment->paid_at?->equalTo(now()))->toBeTrue()
            ->and($payment->provider_transaction_id)->toBe('trx-'.$payment->order_id)
            ->and($subscription->status)->toBe(Subscription::STATUS_ACTIVE)
            ->and($subscription->ends_at?->equalTo($currentEnd->copy()->addDays(30)))->toBeTrue()
            ->and($subscription->grace_ends_at)->toBeNull();
    } finally {
        cleanupBillingTenant($tenant);
    }
});

test('duplicate settlement webhook does not double extend the subscription', function () {
    $this->travelTo(Carbon::parse('2026-12-30 10:00:00'));
    config()->set('billing.midtrans.server_key', 'test-server-key');

    $owner = User::factory()->create();
    $tenant = makeBillingTenant($owner, 'webhook-duplicate');

    try {
        $subscription = $tenant->subscription()->firstOrFail();
        $payment = createPendingPayment($subscription);
        $payload = midtransWebhookPayload($payment, 'test-server-key');

        $this->postJson(route('webhooks.midtrans'), $payload)->assertOk();
        $firstEnd = $subscription->refresh()->ends_at?->toIso8601String();

        $this->postJson(route('webhooks.midtrans'), $payload)->assertOk();

        expect($subscription->refresh()->ends_at?->toIso8601String())->toBe($firstEnd)
            ->and(Payment::query()->where('tenant_id', $tenant->id)->count())->toBe(1);
    } finally {
        cleanupBillingTenant($tenant);
    }
});

test('webhook rejects invalid signature and mismatched amount without changing payment', function () {
    config()->set('billing.midtrans.server_key', 'test-server-key');

    $owner = User::factory()->create();
    $tenant = makeBillingTenant($owner, 'webhook-security');

    try {
        $subscription = $tenant->subscription()->firstOrFail();
        $payment = createPendingPayment($subscription);

        $this->postJson(route('webhooks.midtrans'), [
            ...midtransWebhookPayload($payment, 'test-server-key'),
            'signature_key' => 'invalid-signature',
        ])->assertForbidden();

        $this->postJson(route('webhooks.midtrans'), midtransWebhookPayload($payment, 'test-server-key', 'settlement', '1000.00'))
            ->assertUnprocessable();

        expect($payment->refresh()->status)->toBe(Payment::STATUS_PENDING)
            ->and($subscription->refresh()->status)->toBe(Subscription::STATUS_TRIALING);
    } finally {
        cleanupBillingTenant($tenant);
    }
});

test('payment during grace period reactivates the subscription', function () {
    $this->travelTo(Carbon::parse('2026-12-30 10:00:00'));
    config()->set('billing.midtrans.server_key', 'test-server-key');

    $owner = User::factory()->create();
    $tenant = makeBillingTenant($owner, 'webhook-grace');

    try {
        $subscription = $tenant->subscription()->firstOrFail();
        $subscription->forceFill([
            'status' => Subscription::STATUS_PAST_DUE,
            'ends_at' => now()->subDays(2),
            'grace_ends_at' => now()->addDay(),
        ])->save();

        $payment = createPendingPayment($subscription);

        $this->postJson(route('webhooks.midtrans'), midtransWebhookPayload($payment, 'test-server-key'))
            ->assertOk();

        $subscription->refresh();

        expect($subscription->status)->toBe(Subscription::STATUS_ACTIVE)
            ->and($subscription->ends_at?->equalTo(now()->addDays(30)))->toBeTrue()
            ->and($subscription->grace_ends_at)->toBeNull()
            ->and($subscription->isStorefrontAccessible())->toBeTrue();
    } finally {
        cleanupBillingTenant($tenant);
    }
});

test('suspended store shows suspended storefront while owner can still open dashboard and billing', function () {
    $owner = User::factory()->create();
    $tenant = makeBillingTenant($owner, 'toko-suspend');

    try {
        $tenant->subscription()->firstOrFail()->forceFill([
            'status' => Subscription::STATUS_SUSPENDED,
        ])->save();

        $host = 'toko-suspend.'.config('tenancy.domain_suffix');
        $this->get('http://'.$host.'/')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('storefront/suspended'));

        $this->actingAs($owner)->get(route('stores.show', $tenant))->assertOk();
        $this->actingAs($owner)->get(route('stores.billing.show', $tenant))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('store-admin/billing'));
    } finally {
        cleanupBillingTenant($tenant);
    }
});

test('sweep sends h-3 reminder once and moves expired trial to past due with grace period', function () {
    $this->travelTo(Carbon::parse('2026-01-15 01:00:00'));
    Mail::fake();

    $owner = User::factory()->create();
    $tenant = makeBillingTenant($owner, 'sweep-reminder');

    try {
        $subscription = $tenant->subscription()->firstOrFail();
        $subscription->forceFill([
            'status' => Subscription::STATUS_TRIALING,
            'ends_at' => now()->addDays(2),
            'reminder_h3_sent_at' => null,
            'reminder_h0_sent_at' => null,
        ])->save();

        $this->artisan('subscriptions:sweep')->assertSuccessful();
        $this->artisan('subscriptions:sweep')->assertSuccessful();

        Mail::assertSent(SubscriptionReminderMail::class, 1);
        Mail::assertSent(SubscriptionReminderMail::class, fn (SubscriptionReminderMail $mail): bool => $mail->hasTo($owner->email)
            && $mail->type === 'h3');
        expect($subscription->refresh()->reminder_h3_sent_at)->not->toBeNull()
            ->and($subscription->status)->toBe(Subscription::STATUS_TRIALING);
    } finally {
        cleanupBillingTenant($tenant);
    }
});

test('sweep sends h-0 reminder and moves expired subscription to past due then suspended after grace', function () {
    Mail::fake();

    $owner = User::factory()->create();
    $tenant = makeBillingTenant($owner, 'sweep-expired');

    try {
        $subscription = $tenant->subscription()->firstOrFail();
        $this->travelTo(Carbon::parse('2026-12-30 10:00:00'));
        $subscription->update([
            'status' => Subscription::STATUS_ACTIVE,
            'trial_ends_at' => now()->subDays(30),
            'ends_at' => now()->subMinute(),
            'grace_ends_at' => null,
            'reminder_h3_sent_at' => null,
            'reminder_h0_sent_at' => null,
        ]);

        $this->artisan('subscriptions:sweep')->assertSuccessful();

        $subscription->refresh();

        Mail::assertSent(SubscriptionReminderMail::class, fn (SubscriptionReminderMail $mail): bool => $mail->hasTo($owner->email)
            && $mail->type === 'h0');
        expect($subscription->status)->toBe(Subscription::STATUS_PAST_DUE)
            ->and($subscription->grace_ends_at?->equalTo(now()->addDays(3)))->toBeTrue();

        $this->travel(4)->days();
        $this->artisan('subscriptions:sweep')->assertSuccessful();

        expect($subscription->refresh()->status)->toBe(Subscription::STATUS_SUSPENDED)
            ->and($subscription->isStorefrontAccessible())->toBeFalse();
    } finally {
        cleanupBillingTenant($tenant);
    }
});

test('super admin panel forbids regular users and lets admin extend or suspend a store', function () {
    $admin = User::factory()->create();
    $admin->forceFill(['is_admin' => true])->save();
    $owner = User::factory()->create();
    $tenant = makeBillingTenant($owner, 'admin-panel');

    try {
        $this->actingAs($owner)
            ->get(route('admin.stores.index'))
            ->assertForbidden();

        $this->actingAs($owner)
            ->post(route('admin.stores.suspend', $tenant))
            ->assertForbidden();

        $this->actingAs($admin)
            ->get(route('admin.stores.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('super-admin/stores/index')->has('stores', 1));

        $this->actingAs($admin)
            ->post(route('admin.stores.extend', $tenant))
            ->assertRedirect();

        $subscription = $tenant->subscription()->firstOrFail();
        expect($subscription->status)->toBe(Subscription::STATUS_ACTIVE)
            ->and($subscription->ends_at?->greaterThan(now()->addDays(14)))->toBeTrue();

        $this->actingAs($admin)
            ->post(route('admin.stores.suspend', $tenant))
            ->assertRedirect();

        expect($tenant->subscription()->firstOrFail()->status)->toBe(Subscription::STATUS_SUSPENDED);

        $this->actingAs($admin)
            ->post(route('admin.stores.activate', $tenant))
            ->assertRedirect();

        expect($tenant->subscription()->firstOrFail()->status)->toBe(Subscription::STATUS_ACTIVE);
    } finally {
        cleanupBillingTenant($tenant);
    }
});
