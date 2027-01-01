<?php

namespace App\Http\Controllers\Webhooks;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Services\DokuGateway;
use App\Services\SubscriptionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class DokuWebhookController extends Controller
{
    public function __construct(
        private readonly DokuGateway $gateway,
        private readonly SubscriptionService $subscriptions,
    ) {}

    public function __invoke(Request $request): JsonResponse
    {
        $payload = $this->gateway->verifyNotification(
            $request->getContent(),
            $request->header('Client-Id'),
            $request->header('Request-Id'),
            $request->header('Request-Timestamp'),
            $request->header('Signature'),
            '/'.ltrim($request->path(), '/'),
        );

        if ($payload === null) {
            Log::warning('DOKU notification rejected: invalid signature or payload');

            return response()->json(['status' => 'error', 'message' => 'Signature tidak valid.'], 403);
        }

        $invoiceNumber = $payload['order']['invoice_number'] ?? null;

        if (! is_string($invoiceNumber) || $invoiceNumber === '') {
            return response()->json(['status' => 'error', 'message' => 'Payload tidak valid.'], 422);
        }

        $payment = Payment::query()
            ->where('provider', 'doku')
            ->where('order_id', $invoiceNumber)
            ->first();

        if ($payment === null) {
            return response()->json(['status' => 'error', 'message' => 'Pembayaran tidak ditemukan.'], 404);
        }

        $receivedAmount = $payload['order']['amount'] ?? null;

        if (! is_numeric($receivedAmount) || abs((float) $receivedAmount - $payment->amount) > 0.01) {
            Log::warning('DOKU notification amount mismatch', [
                'order_id' => $invoiceNumber,
                'expected' => $payment->amount,
                'received' => is_scalar($receivedAmount) ? $receivedAmount : null,
            ]);

            return response()->json(['status' => 'error', 'message' => 'Nominal tidak sesuai.'], 422);
        }

        $transactionStatus = strtoupper(trim(is_string($payload['transaction']['status'] ?? null) ? $payload['transaction']['status'] : ''));
        $orderStatus = strtoupper(trim(is_string($payload['order']['status'] ?? null) ? $payload['order']['status'] : ''));

        if ($transactionStatus === 'SUCCESS') {
            $this->subscriptions->markPaid($payment, $payload);
        } elseif ($orderStatus === 'ORDER_EXPIRED' || $transactionStatus === 'EXPIRED') {
            $this->subscriptions->markUnsuccessful($payment, Payment::STATUS_EXPIRED, $payload);
        }
        // Checkout: a FAILED transaction is ignored because the customer can
        // still retry with another payment method on the same checkout page.

        return response()->json(['status' => 'ok']);
    }
}
