<?php

namespace App\Services;

use App\Models\Payment;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use JsonException;
use RuntimeException;

class DokuGateway
{
    private const CHECKOUT_PATH = '/checkout/v1/payment';

    public function isConfigured(): bool
    {
        return filled(config('billing.doku.client_id'))
            && filled(config('billing.doku.secret_key'));
    }

    /**
     * Create a DOKU Checkout payment session and return its hosted page URL.
     *
     * @return array{checkout_id: string, redirect_url: string}
     */
    public function createCheckoutPayment(Payment $payment, Tenant $tenant, User $owner): array
    {
        $clientId = trim((string) config('billing.doku.client_id'));
        $secretKey = trim((string) config('billing.doku.secret_key'));

        if ($clientId === '' || $secretKey === '') {
            throw new RuntimeException('DOKU belum dikonfigurasi.');
        }

        $billingUrl = route('stores.billing.show', ['tenant' => $tenant->id]);

        $payload = [
            'order' => [
                'amount' => (int) $payment->amount,
                'invoice_number' => $payment->order_id,
                'currency' => (string) config('billing.plan.currency', 'IDR'),
                'callback_url' => $billingUrl,
                'callback_url_cancel' => $billingUrl,
                'callback_url_result' => $billingUrl,
                'auto_redirect' => true,
                'line_items' => [[
                    'id' => 'tokoku-standard-30',
                    'name' => 'Langganan Tokoku 30 hari',
                    'quantity' => 1,
                    'price' => (int) $payment->amount,
                ]],
            ],
            'payment' => [
                'payment_due_date' => 1440,
            ],
            'customer' => [
                'name' => Str::limit((string) ($owner->name ?: 'Pemilik Toko'), 50, ''),
                'email' => $owner->email,
            ],
            'additional_info' => [
                'override_notification_url' => filled(config('billing.doku.webhook_url'))
                    ? (string) config('billing.doku.webhook_url')
                    : route('webhooks.doku'),
            ],
        ];

        $body = json_encode($payload, JSON_THROW_ON_ERROR);
        $requestId = (string) Str::uuid();
        $timestamp = now()->utc()->format('Y-m-d\TH:i:s\Z');
        $signature = $this->signature($clientId, $requestId, $timestamp, self::CHECKOUT_PATH, $body, $secretKey);

        $response = Http::withHeaders([
            'Content-Type' => 'application/json',
            'Client-Id' => $clientId,
            'Request-Id' => $requestId,
            'Request-Timestamp' => $timestamp,
            'Signature' => $signature,
        ])
            ->withBody($body, 'application/json')
            ->timeout(15)
            ->post($this->baseUrl().self::CHECKOUT_PATH);

        $message = $response->json('message');
        $orderData = $response->json('response.order');
        $paymentData = $response->json('response.payment');
        $sessionId = is_array($orderData) ? ($orderData['session_id'] ?? null) : null;
        $redirectUrl = is_array($paymentData) ? ($paymentData['url'] ?? null) : null;

        if (
            ! $response->successful()
            || ! is_array($message)
            || ! in_array('SUCCESS', $message, true)
            || ! is_string($sessionId)
            || $sessionId === ''
            || ! is_string($redirectUrl)
            || ! $this->isAllowedRedirectUrl($redirectUrl)
        ) {
            throw new RuntimeException('DOKU menolak transaksi (HTTP '.$response->status().').');
        }

        return [
            'checkout_id' => $sessionId,
            'redirect_url' => $redirectUrl,
        ];
    }

    /**
     * Query DOKU's Check Status API for a pending Checkout invoice.
     *
     * @return array<string, mixed>|null
     */
    public function fetchOrderStatus(Payment $payment): ?array
    {
        $clientId = trim((string) config('billing.doku.client_id'));
        $secretKey = trim((string) config('billing.doku.secret_key'));

        if ($clientId === '' || $secretKey === '' || $payment->order_id === '') {
            return null;
        }

        $requestTarget = '/orders/v1/status/'.rawurlencode($payment->order_id);
        $requestId = (string) Str::uuid();
        $timestamp = now()->utc()->format('Y-m-d\TH:i:s\Z');
        $signature = $this->getSignature($clientId, $requestId, $timestamp, $requestTarget, $secretKey);

        $response = Http::withHeaders([
            'Client-Id' => $clientId,
            'Request-Id' => $requestId,
            'Request-Timestamp' => $timestamp,
            'Signature' => $signature,
        ])
            ->timeout(8)
            ->get($this->baseUrl().$requestTarget);

        if (! $response->successful()) {
            return null;
        }

        $decoded = $response->json();

        if (! is_array($decoded) || $decoded === [] || array_is_list($decoded)) {
            return null;
        }

        return $decoded;
    }

    /**
     * Validate a DOKU HTTP notification signature and return its decoded payload.
     *
     * @return array<string, mixed>|null
     */
    public function verifyNotification(
        string $rawBody,
        ?string $clientId,
        ?string $requestId,
        ?string $timestamp,
        ?string $signature,
        string $requestTarget,
    ): ?array {
        $expectedClientId = trim((string) config('billing.doku.client_id'));
        $secretKey = trim((string) config('billing.doku.secret_key'));

        if ($expectedClientId === '' || $secretKey === '' || trim($rawBody) === ''
            || $clientId === null || trim($clientId) !== $expectedClientId
            || $requestId === null || trim($requestId) === ''
            || $timestamp === null || trim($timestamp) === ''
            || $signature === null || trim($signature) === '') {
            return null;
        }

        try {
            $decoded = json_decode($rawBody, true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            return null;
        }

        if (! is_array($decoded) || $decoded === [] || array_is_list($decoded)) {
            return null;
        }

        $expected = $this->signature(
            trim($clientId),
            trim($requestId),
            trim($timestamp),
            $requestTarget,
            $rawBody,
            $secretKey,
        );

        if (! hash_equals($expected, trim($signature))) {
            return null;
        }

        return $decoded;
    }

    private function signature(
        string $clientId,
        string $requestId,
        string $timestamp,
        string $requestTarget,
        string $body,
        string $secretKey,
    ): string {
        $digest = base64_encode(hash('sha256', $body, true));

        $stringToSign = "Client-Id:{$clientId}\nRequest-Id:{$requestId}\nRequest-Timestamp:{$timestamp}\nRequest-Target:{$requestTarget}\nDigest:{$digest}";

        return 'HMACSHA256='.base64_encode(hash_hmac('sha256', $stringToSign, $secretKey, true));
    }

    private function getSignature(
        string $clientId,
        string $requestId,
        string $timestamp,
        string $requestTarget,
        string $secretKey,
    ): string {
        $stringToSign = "Client-Id:{$clientId}\nRequest-Id:{$requestId}\nRequest-Timestamp:{$timestamp}\nRequest-Target:{$requestTarget}";

        return 'HMACSHA256='.base64_encode(hash_hmac('sha256', $stringToSign, $secretKey, true));
    }

    private function baseUrl(): string
    {
        return (bool) config('billing.doku.is_production')
            ? 'https://api.doku.com'
            : 'https://api-sandbox.doku.com';
    }

    private function isAllowedRedirectUrl(string $url): bool
    {
        // Reject characters that browsers and parse_url interpret differently
        // (backslashes, whitespace) so the checked host is the navigated host.
        if (preg_match('/[\s\\\\]/', $url) === 1) {
            return false;
        }

        $parts = parse_url($url);

        if (! is_array($parts)
            || ($parts['scheme'] ?? null) !== 'https'
            || isset($parts['user'])
            || isset($parts['pass'])) {
            return false;
        }

        $host = strtolower((string) ($parts['host'] ?? ''));

        if (preg_match('/^[a-z0-9]+(\.[a-z0-9-]+)+$/', $host) !== 1) {
            return false;
        }

        return $host === 'doku.com' || str_ends_with($host, '.doku.com');
    }
}
