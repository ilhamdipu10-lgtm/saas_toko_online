<?php

namespace App\Services;

use App\Models\Payment;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

class MidtransGateway
{
    public function isConfigured(): bool
    {
        return filled(config('billing.midtrans.server_key'));
    }

    /**
     * @return array{token: string, redirect_url: string}
     */
    public function createSnapTransaction(Payment $payment, Tenant $tenant, User $owner): array
    {
        $serverKey = (string) config('billing.midtrans.server_key');

        if ($serverKey === '') {
            throw new RuntimeException('Midtrans belum dikonfigurasi.');
        }

        $baseUrl = config('billing.midtrans.is_production')
            ? 'https://app.midtrans.com'
            : 'https://app.sandbox.midtrans.com';

        $payload = [
            'transaction_details' => [
                'order_id' => $payment->order_id,
                'gross_amount' => $payment->amount,
            ],
            'item_details' => [[
                'id' => 'tokoku-standard-30',
                'price' => $payment->amount,
                'quantity' => 1,
                'name' => 'Langganan Tokoku 30 hari',
            ]],
            'customer_details' => [
                'first_name' => Str::limit((string) ($owner->name ?: 'Pemilik Toko'), 50, ''),
                'email' => $owner->email,
            ],
            'callbacks' => [
                'finish' => route('stores.billing.show', ['tenant' => $tenant->id]),
            ],
        ];

        $response = Http::withBasicAuth($serverKey, '')
            ->acceptJson()
            ->timeout(15)
            ->post($baseUrl.'/snap/v1/transactions', $payload);

        $redirectUrl = $response->json('redirect_url');

        if (! $response->successful() || ! is_string($redirectUrl) || $redirectUrl === '') {
            throw new RuntimeException('Midtrans menolak transaksi (HTTP '.$response->status().').');
        }

        return [
            'token' => (string) $response->json('token'),
            'redirect_url' => $redirectUrl,
        ];
    }

    public function verifySignature(string $orderId, string $statusCode, string $grossAmount, string $signature): bool
    {
        $serverKey = (string) config('billing.midtrans.server_key');

        if ($serverKey === '' || $signature === '') {
            return false;
        }

        $expected = hash('sha512', $orderId.$statusCode.$grossAmount.$serverKey);

        return hash_equals($expected, $signature);
    }
}
