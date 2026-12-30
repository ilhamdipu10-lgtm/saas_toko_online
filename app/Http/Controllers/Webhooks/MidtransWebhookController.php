<?php

namespace App\Http\Controllers\Webhooks;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Services\MidtransGateway;
use App\Services\SubscriptionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class MidtransWebhookController extends Controller
{
    public function __construct(
        private readonly MidtransGateway $gateway,
        private readonly SubscriptionService $subscriptions,
    ) {}

    public function __invoke(Request $request): JsonResponse
    {
        $orderId = $request->input('order_id');
        $statusCode = $request->input('status_code');
        $grossAmount = $request->input('gross_amount');
        $signature = $request->input('signature_key');
        $transactionStatus = $request->input('transaction_status');

        if (! is_string($orderId) || ! is_string($statusCode) || ! is_string($grossAmount)
            || ! is_string($signature) || ! is_string($transactionStatus)) {
            return response()->json(['message' => 'Payload tidak valid.'], 422);
        }

        if (! $this->gateway->verifySignature($orderId, $statusCode, $grossAmount, $signature)) {
            Log::warning('Midtrans webhook signature mismatch', ['order_id' => $orderId]);

            return response()->json(['message' => 'Signature tidak valid.'], 403);
        }

        $payment = Payment::query()->where('order_id', $orderId)->first();

        if ($payment === null) {
            return response()->json(['message' => 'Pembayaran tidak ditemukan.'], 404);
        }

        if (abs((float) $grossAmount - $payment->amount) > 0.01) {
            Log::warning('Midtrans webhook amount mismatch', [
                'order_id' => $orderId,
                'expected' => $payment->amount,
                'received' => $grossAmount,
            ]);

            return response()->json(['message' => 'Nominal tidak sesuai.'], 422);
        }

        $payload = $request->all();

        switch ($transactionStatus) {
            case 'settlement':
                $this->subscriptions->markPaid($payment, $payload);
                break;
            case 'capture':
                if ($request->input('fraud_status', 'accept') === 'accept') {
                    $this->subscriptions->markPaid($payment, $payload);
                }
                break;
            case 'deny':
            case 'cancel':
                $this->subscriptions->markUnsuccessful($payment, Payment::STATUS_FAILED, $payload);
                break;
            case 'expire':
                $this->subscriptions->markUnsuccessful($payment, Payment::STATUS_EXPIRED, $payload);
                break;
            default:
                break;
        }

        return response()->json(['status' => 'ok']);
    }
}
