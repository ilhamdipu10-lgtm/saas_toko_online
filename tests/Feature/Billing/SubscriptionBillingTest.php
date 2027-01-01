<?php

use App\Mail\SubscriptionReminderMail;
use App\Models\Payment;
use App\Models\Subscription;
use App\Models\Tenant;
use App\Models\User;
use App\Services\TenantStoreSeeder;
use Illuminate\Foundation\Testing\TestCase;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Testing\TestResponse;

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

function configureDoku(): void
{
    config()->set('billing.doku.client_id', 'test-client-id');
    config()->set('billing.doku.secret_key', 'test-secret-key');
    config()->set('billing.doku.is_production', false);
    config()->set('billing.doku.webhook_url', null);
}

/**
 * @param  array<string, mixed>  $overrides
 */
function createPendingPayment(Subscription $subscription, array $overrides = []): Payment
{
    return Payment::create([
        'subscription_id' => $subscription->id,
        'tenant_id' => $subscription->tenant_id,
        'provider' => 'doku',
        'order_id' => 'SUB-TEST-'.strtoupper(bin2hex(random_bytes(5))),
        'amount' => 19900,
        'currency' => 'IDR',
        'status' => Payment::STATUS_PENDING,
        'expires_at' => now()->addDay(),
        ...$overrides,
    ]);
}

/**
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function dokuNotificationPayload(Payment $payment, array $overrides = []): array
{
    $base = [
        'order' => [
            'invoice_number' => $payment->order_id,
            'amount' => 19900,
            'currency' => 'IDR',
            'session_id' => 'session-123',
        ],
        'customer' => [
            'name' => 'Owner',
            'email' => 'owner@example.com',
        ],
        'transaction' => [
            'type' => 'SALE',
            'status' => 'SUCCESS',
            'date' => '2026-12-30T03:00:00Z',
            'original_request_id' => 'trx-12345678',
        ],
        'service' => ['id' => 'VIRTUAL_ACCOUNT'],
        'acquirer' => ['id' => 'BANK_BCA'],
        'channel' => ['id' => 'VIRTUAL_ACCOUNT_BCA', 'name' => 'BCA Virtual Account'],
    ];

    return array_replace_recursive($base, $overrides);
}

/**
 * @param  array<string, mixed>  $payload
 * @return array<string, string>
 */
function dokuNotificationHeaders(array $payload): array
{
    $body = json_encode($payload);
    $digest = base64_encode(hash('sha256', $body, true));
    $stringToSign = "Client-Id:test-client-id\nRequest-Id:req-0001\nRequest-Timestamp:2026-12-30T03:00:00Z\nRequest-Target:/webhooks/doku\nDigest:{$digest}";

    return [
        'Client-Id' => 'test-client-id',
        'Request-Id' => 'req-0001',
        'Request-Timestamp' => '2026-12-30T03:00:00Z',
        'Signature' => 'HMACSHA256='.base64_encode(hash_hmac('sha256', $stringToSign, 'test-secret-key', true)),
    ];
}

/**
 * @param  array<string, mixed>  $payload
 * @param  array<string, string>|null  $headers
 */
function postDokuNotification(TestCase $test, array $payload, ?array $headers = null): TestResponse
{
    $headers ??= dokuNotificationHeaders($payload);

    $server = [
        'CONTENT_TYPE' => 'application/json',
        'HTTP_ACCEPT' => 'application/json',
    ];

    foreach ($headers as $name => $value) {
        $server['HTTP_'.strtoupper(str_replace('-', '_', $name))] = $value;
    }

    return $test->call('POST', route('webhooks.doku'), [], [], [], $server, json_encode($payload));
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

    $response = $this->post(route('stores.store'), [
        'name' => 'Toko Trial Form',
        'subdomain' => 'toko-trial-form',
        'plan' => 'standard',
    ]);

    $host = 'toko-trial-form.'.config('tenancy.domain_suffix');
    $tenant = Tenant::query()
        ->whereHas('domains', fn ($query) => $query->where('domain', $host))
        ->firstOrFail();

    $response->assertRedirect(route('stores.show', $tenant));

    try {
        $subscription = $tenant->subscription()->firstOrFail();

        expect($subscription->status)->toBe(Subscription::STATUS_TRIALING)
            ->and($subscription->ends_at?->equalTo(now()->addDays(14)))->toBeTrue();
    } finally {
        $tenant->delete();
    }
});

test('checkout creates a doku checkout payment and redirects to sandbox', function () {
    $this->travelTo(Carbon::parse('2026-12-30 10:00:00'));
    configureDoku();

    Http::preventStrayRequests();
    Http::fake([
        'https://api-sandbox.doku.com/checkout/v1/payment' => Http::response([
            'message' => ['SUCCESS'],
            'response' => [
                'order' => [
                    'amount' => '19900',
                    'invoice_number' => 'SUB-FAKE',
                    'currency' => 'IDR',
                    'session_id' => 'session-123',
                ],
                'payment' => [
                    'payment_due_date' => 1440,
                    'token_id' => 'session-123token',
                    'url' => 'https://sandbox.doku.com/checkout-link-v2/session-123',
                    'expired_date' => '20261231100000',
                ],
            ],
        ], 200),
    ]);

    $owner = User::factory()->create([
        'name' => 'Budi',
        'email' => 'budi@example.com',
    ]);
    $tenant = makeBillingTenant($owner, 'checkout-billing');

    try {
        $this->actingAs($owner)
            ->post(route('stores.billing.checkout', $tenant))
            ->assertRedirect('https://sandbox.doku.com/checkout-link-v2/session-123');

        $payment = Payment::query()->where('tenant_id', $tenant->id)->firstOrFail();

        expect($payment->status)->toBe(Payment::STATUS_PENDING)
            ->and($payment->provider)->toBe('doku')
            ->and($payment->amount)->toBe(19900)
            ->and($payment->checkout_id)->toBe('session-123')
            ->and($payment->redirect_url)->toBe('https://sandbox.doku.com/checkout-link-v2/session-123');

        Http::assertSent(function (ClientRequest $request) use ($payment, $tenant): bool {
            $body = $request->body();
            $data = json_decode($body, true);
            $digest = base64_encode(hash('sha256', $body, true));
            $stringToSign = 'Client-Id:test-client-id'."\n"
                .'Request-Id:'.$request->header('Request-Id')[0]."\n"
                .'Request-Timestamp:'.$request->header('Request-Timestamp')[0]."\n"
                ."Request-Target:/checkout/v1/payment\n"
                .'Digest:'.$digest;
            $expectedSignature = 'HMACSHA256='.base64_encode(hash_hmac('sha256', $stringToSign, 'test-secret-key', true));

            return $request->url() === 'https://api-sandbox.doku.com/checkout/v1/payment'
                && $request->hasHeader('Client-Id', 'test-client-id')
                && $request->hasHeader('Signature', $expectedSignature)
                && preg_match('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/', $request->header('Request-Timestamp')[0]) === 1
                && $data['order']['amount'] === 19900
                && $data['order']['invoice_number'] === $payment->order_id
                && $data['order']['currency'] === 'IDR'
                && $data['order']['callback_url'] === route('stores.billing.show', ['tenant' => $tenant->id])
                && $data['order']['callback_url_cancel'] === route('stores.billing.show', ['tenant' => $tenant->id])
                && $data['order']['auto_redirect'] === true
                && $data['payment']['payment_due_date'] === 1440
                && $data['customer']['email'] === 'budi@example.com'
                && $data['additional_info']['override_notification_url'] === route('webhooks.doku');
        });
    } finally {
        cleanupBillingTenant($tenant);
    }
});

test('checkout returns an error and creates no payment when doku is not configured', function () {
    config()->set('billing.doku.client_id', null);
    config()->set('billing.doku.secret_key', null);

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

test('checkout rejects a gateway redirect url that only looks like a doku host', function () {
    $this->travelTo(Carbon::parse('2026-12-30 10:00:00'));
    configureDoku();

    Http::preventStrayRequests();
    Http::fake([
        'https://api-sandbox.doku.com/checkout/v1/payment' => Http::response([
            'message' => ['SUCCESS'],
            'response' => [
                'order' => [
                    'amount' => '19900',
                    'invoice_number' => 'SUB-FAKE',
                    'currency' => 'IDR',
                    'session_id' => 'session-123',
                ],
                'payment' => [
                    'url' => 'https://evil.com\\@sandbox.doku.com/checkout-link-v2/session-123',
                ],
            ],
        ], 200),
    ]);

    $owner = User::factory()->create();
    $tenant = makeBillingTenant($owner, 'checkout-evil-url');

    try {
        $this->actingAs($owner)
            ->from(route('stores.billing.show', $tenant))
            ->post(route('stores.billing.checkout', $tenant))
            ->assertRedirect(route('stores.billing.show', $tenant))
            ->assertSessionHas('error');

        $payment = Payment::query()->where('tenant_id', $tenant->id)->firstOrFail();

        expect($payment->status)->toBe(Payment::STATUS_FAILED)
            ->and($payment->redirect_url)->toBeNull();
    } finally {
        cleanupBillingTenant($tenant);
    }
});

test('success notification marks payment paid and extends from the current active period', function () {
    $this->travelTo(Carbon::parse('2026-12-30 10:00:00'));
    configureDoku();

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
        $payload = dokuNotificationPayload($payment);

        postDokuNotification($this, $payload)
            ->assertOk()
            ->assertJson(['status' => 'ok']);

        $payment->refresh();
        $subscription->refresh();

        expect($payment->status)->toBe(Payment::STATUS_PAID)
            ->and($payment->paid_at?->equalTo(now()))->toBeTrue()
            ->and($payment->provider_transaction_id)->toBe('trx-12345678')
            ->and($payment->method)->toBe('virtual_account_bca')
            ->and($subscription->status)->toBe(Subscription::STATUS_ACTIVE)
            ->and($subscription->ends_at?->equalTo($currentEnd->copy()->addDays(30)))->toBeTrue()
            ->and($subscription->grace_ends_at)->toBeNull();
    } finally {
        cleanupBillingTenant($tenant);
    }
});

test('failed checkout notification is ignored so the customer can retry another method', function () {
    $this->travelTo(Carbon::parse('2026-12-30 10:00:00'));
    configureDoku();

    $owner = User::factory()->create();
    $tenant = makeBillingTenant($owner, 'webhook-failed');

    try {
        $subscription = $tenant->subscription()->firstOrFail();
        $payment = createPendingPayment($subscription);
        $endsAt = $subscription->ends_at?->toIso8601String();

        $payload = dokuNotificationPayload($payment, [
            'transaction' => ['status' => 'FAILED'],
        ]);

        postDokuNotification($this, $payload)
            ->assertOk()
            ->assertJson(['status' => 'ok']);

        expect($payment->refresh()->status)->toBe(Payment::STATUS_PENDING)
            ->and($subscription->refresh()->status)->toBe(Subscription::STATUS_TRIALING)
            ->and($subscription->ends_at?->toIso8601String())->toBe($endsAt);
    } finally {
        cleanupBillingTenant($tenant);
    }
});

test('duplicate success notification does not double extend the subscription', function () {
    $this->travelTo(Carbon::parse('2026-12-30 10:00:00'));
    configureDoku();

    $owner = User::factory()->create();
    $tenant = makeBillingTenant($owner, 'webhook-duplicate');

    try {
        $subscription = $tenant->subscription()->firstOrFail();
        $payment = createPendingPayment($subscription);
        $payload = dokuNotificationPayload($payment);

        postDokuNotification($this, $payload)->assertOk();
        $firstEnd = $subscription->refresh()->ends_at?->toIso8601String();

        postDokuNotification($this, $payload)->assertOk();

        expect($subscription->refresh()->ends_at?->toIso8601String())->toBe($firstEnd)
            ->and(Payment::query()->where('tenant_id', $tenant->id)->count())->toBe(1);
    } finally {
        cleanupBillingTenant($tenant);
    }
});

test('notification rejects invalid signature and mismatched amount without changing payment', function () {
    configureDoku();

    $owner = User::factory()->create();
    $tenant = makeBillingTenant($owner, 'webhook-security');

    try {
        $subscription = $tenant->subscription()->firstOrFail();
        $payment = createPendingPayment($subscription);
        $payload = dokuNotificationPayload($payment);

        $invalidHeaders = dokuNotificationHeaders($payload);
        $invalidHeaders['Signature'] = 'HMACSHA256=invalid-signature';
        postDokuNotification($this, $payload, $invalidHeaders)->assertForbidden();

        $mismatchPayload = dokuNotificationPayload($payment, [
            'order' => ['amount' => 1000],
        ]);
        postDokuNotification($this, $mismatchPayload)->assertUnprocessable();

        expect($payment->refresh()->status)->toBe(Payment::STATUS_PENDING)
            ->and($subscription->refresh()->status)->toBe(Subscription::STATUS_TRIALING);
    } finally {
        cleanupBillingTenant($tenant);
    }
});

test('expired notification marks pending payment expired without extending the subscription', function () {
    $this->travelTo(Carbon::parse('2026-12-30 10:00:00'));
    configureDoku();

    $owner = User::factory()->create();
    $tenant = makeBillingTenant($owner, 'webhook-expired');

    try {
        $subscription = $tenant->subscription()->firstOrFail();
        $payment = createPendingPayment($subscription);
        $endsAt = $subscription->ends_at?->toIso8601String();

        $payload = dokuNotificationPayload($payment, [
            'order' => ['status' => 'ORDER_EXPIRED'],
            'transaction' => ['status' => 'PENDING'],
        ]);

        postDokuNotification($this, $payload)->assertOk();

        expect($payment->refresh()->status)->toBe(Payment::STATUS_EXPIRED)
            ->and($subscription->refresh()->status)->toBe(Subscription::STATUS_TRIALING)
            ->and($subscription->ends_at?->toIso8601String())->toBe($endsAt);
    } finally {
        cleanupBillingTenant($tenant);
    }
});

test('payment during grace period reactivates the subscription', function () {
    $this->travelTo(Carbon::parse('2026-12-30 10:00:00'));
    configureDoku();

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
        $payload = dokuNotificationPayload($payment);

        postDokuNotification($this, $payload)->assertOk();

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

test('billing page reconciles pending DOKU e-wallet payment via Check Status API', function () {
    $this->travelTo(Carbon::parse('2026-12-30 10:00:00'));
    configureDoku();

    $owner = User::factory()->create();
    $tenant = makeBillingTenant($owner, 'billing-check-status');

    try {
        $subscription = $tenant->subscription()->firstOrFail();
        $payment = createPendingPayment($subscription, [
            'redirect_url' => 'https://sandbox.doku.com/checkout-link-v2/session-sp',
        ]);

        Http::preventStrayRequests();
        Http::fake([
            "https://api-sandbox.doku.com/orders/v1/status/{$payment->order_id}" => Http::response([
                'order' => [
                    'invoice_number' => $payment->order_id,
                    'amount' => 19900,
                    'status' => 'ORDER_GENERATED',
                ],
                'transaction' => [
                    'status' => 'SUCCESS',
                    'payment_channel' => 'SHOPEEPAY',
                ],
            ], 200),
        ]);

        $this->actingAs($owner)
            ->get(route('stores.billing.show', $tenant))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('store-admin/billing')
                ->where('pendingPayment', null)
                ->where('payments.0.status', Payment::STATUS_PAID)
                ->where('payments.0.method', 'shopeepay')
                ->where('subscription.status', Subscription::STATUS_ACTIVE)
            );

        expect($payment->refresh()->status)->toBe(Payment::STATUS_PAID)
            ->and($payment->method)->toBe('shopeepay');
    } finally {
        cleanupBillingTenant($tenant);
    }
});

test('manual billing sync reports pending status cleanly when gateway returns pending', function () {
    configureDoku();

    $owner = User::factory()->create();
    $tenant = makeBillingTenant($owner, 'billing-sync-pending');

    try {
        $subscription = $tenant->subscription()->firstOrFail();
        $payment = createPendingPayment($subscription);

        Http::preventStrayRequests();
        Http::fake([
            "https://api-sandbox.doku.com/orders/v1/status/{$payment->order_id}" => Http::response([
                'order' => [
                    'invoice_number' => $payment->order_id,
                    'amount' => 19900,
                ],
                'transaction' => [
                    'status' => 'PENDING',
                ],
            ], 200),
        ]);

        $this->actingAs($owner)
            ->from(route('stores.billing.show', $tenant))
            ->post(route('stores.billing.sync', $tenant))
            ->assertRedirect(route('stores.billing.show', $tenant))
            ->assertSessionHas('error');

        expect($payment->refresh()->status)->toBe(Payment::STATUS_PENDING);
    } finally {
        cleanupBillingTenant($tenant);
    }
});

test('checkout uses configured custom DOKU webhook url and tunnel host reaches webhook route', function () {
    $this->travelTo(Carbon::parse('2026-12-30 10:00:00'));
    configureDoku();
    config()->set('billing.doku.webhook_url', 'https://3fc3kxh0-8000.asse.devtunnels.ms/webhooks/doku');

    Http::fake([
        'https://api-sandbox.doku.com/checkout/v1/payment' => Http::response([
            'message' => ['SUCCESS'],
            'response' => [
                'order' => ['session_id' => 'session-tunnel'],
                'payment' => ['url' => 'https://sandbox.doku.com/checkout-link-v2/session-tunnel'],
            ],
        ], 200),
    ]);

    $owner = User::factory()->create();
    $tenant = makeBillingTenant($owner, 'checkout-tunnel');

    try {
        $this->actingAs($owner)
            ->post(route('stores.billing.checkout', $tenant))
            ->assertRedirect('https://sandbox.doku.com/checkout-link-v2/session-tunnel');

        Http::assertSent(fn (ClientRequest $request): bool => $request->data()['additional_info']['override_notification_url']
            === 'https://3fc3kxh0-8000.asse.devtunnels.ms/webhooks/doku');

        $payment = Payment::query()->where('tenant_id', $tenant->id)->firstOrFail();
        $payload = dokuNotificationPayload($payment, [
            'channel' => ['id' => null, 'name' => null],
            'transaction' => [
                'status' => 'SUCCESS',
                'payment_channel' => 'SHOPEEPAY',
            ],
        ]);
        $headers = dokuNotificationHeaders($payload);

        $this->postJson('https://3fc3kxh0-8000.asse.devtunnels.ms/webhooks/doku', $payload, $headers)
            ->assertOk()
            ->assertJson(['status' => 'ok']);

        expect($payment->refresh()->status)->toBe(Payment::STATUS_PAID)
            ->and($payment->method)->toBe('shopeepay');
    } finally {
        cleanupBillingTenant($tenant);
    }
});

test('super admin is separated from store dashboard and can view cross-store payments and invoices', function () {
    $admin = User::factory()->create(['email' => 'superadmin-uji@tokoku.test']);
    $admin->forceFill(['is_admin' => true])->save();

    $owner = User::factory()->create();
    $tenant = makeBillingTenant($owner, 'toko-invoice-admin');

    try {
        $subscription = $tenant->subscription()->firstOrFail();
        $paid = createPendingPayment($subscription, [
            'order_id' => 'SUB-ADMIN-PAID-1',
            'status' => Payment::STATUS_PAID,
            'method' => 'shopeepay',
            'paid_at' => now(),
        ]);

        // Logging in as super admin redirects straight to admin panel, not store dashboard.
        $this->post(route('login'), [
            'email' => $admin->email,
            'password' => 'password',
        ])->assertRedirect(route('admin.stores.index'));

        $this->actingAs($admin)->get(route('dashboard'))->assertRedirect(route('admin.stores.index'));
        $this->actingAs($admin)->get(route('stores.create'))->assertRedirect(route('admin.stores.index'));

        $this->actingAs($admin)
            ->get(route('admin.stores.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('super-admin/stores/index')
                ->has('recentPayments', 1)
                ->where('recentPayments.0.order_id', 'SUB-ADMIN-PAID-1')
            );

        $this->actingAs($admin)
            ->get(route('admin.payments.index', ['status' => 'paid', 'search' => 'SUB-ADMIN-PAID-1']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('super-admin/payments/index')
                ->has('payments', 1)
                ->where('payments.0.store_name', $tenant->name)
            );

        $this->actingAs($admin)
            ->get(route('admin.payments.invoice', $paid))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('super-admin/payments/invoice')
                ->where('payment.order_id', 'SUB-ADMIN-PAID-1')
            );

        // Regular owner cannot access super admin payment routes.
        $this->actingAs($owner)->get(route('admin.payments.index'))->assertForbidden();
        $this->actingAs($owner)->get(route('admin.payments.invoice', $paid))->assertForbidden();
    } finally {
        cleanupBillingTenant($tenant);
    }
});

test('store owner can view own billing invoice and cannot access another stores invoice', function () {
    $ownerA = User::factory()->create();
    $ownerB = User::factory()->create();
    $tenantA = makeBillingTenant($ownerA, 'invoice-owner-a');
    $tenantB = makeBillingTenant($ownerB, 'invoice-owner-b');

    try {
        $subA = $tenantA->subscription()->firstOrFail();
        $subB = $tenantB->subscription()->firstOrFail();

        $paymentA = createPendingPayment($subA, [
            'order_id' => 'SUB-OWNER-A',
            'status' => Payment::STATUS_PAID,
            'method' => 'qris',
            'paid_at' => now(),
        ]);
        $paymentB = createPendingPayment($subB, [
            'order_id' => 'SUB-OWNER-B',
        ]);

        $this->actingAs($ownerA)
            ->get(route('stores.billing.invoice', ['tenant' => $tenantA, 'payment' => $paymentA]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('store-admin/invoice')
                ->where('payment.order_id', 'SUB-OWNER-A')
                ->where('store.name', $tenantA->name)
            );

        // Cross-tenant invoice access on own store URL must 404; accessing other store must 403.
        $this->actingAs($ownerA)
            ->get(route('stores.billing.invoice', ['tenant' => $tenantA, 'payment' => $paymentB]))
            ->assertNotFound();

        $this->actingAs($ownerA)
            ->get(route('stores.billing.invoice', ['tenant' => $tenantB, 'payment' => $paymentB]))
            ->assertForbidden();
    } finally {
        cleanupBillingTenant($tenantA);
        cleanupBillingTenant($tenantB);
    }
});
