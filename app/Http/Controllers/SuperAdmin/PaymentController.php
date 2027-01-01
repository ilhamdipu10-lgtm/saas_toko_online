<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Support\PaymentPresenter;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function index(Request $request): Response
    {
        $status = (string) $request->query('status', '');
        $search = trim((string) $request->query('search', ''));

        $allowedStatuses = [
            Payment::STATUS_PAID,
            Payment::STATUS_PENDING,
            Payment::STATUS_EXPIRED,
            Payment::STATUS_FAILED,
        ];

        $activeStatus = in_array($status, $allowedStatuses, true) ? $status : '';

        $payments = Payment::query()
            ->with(['tenant.domains', 'tenant.owner'])
            ->when($activeStatus !== '', fn ($query) => $query->where('status', $activeStatus))
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($inner) use ($search): void {
                    $inner->where('order_id', 'like', '%'.$search.'%')
                        ->orWhereHas('tenant', fn ($tenantQuery) => $tenantQuery->where('name', 'like', '%'.$search.'%'))
                        ->orWhereHas('tenant.owner', fn ($ownerQuery) => $ownerQuery->where('email', 'like', '%'.$search.'%'));
                });
            })
            ->latest()
            ->limit(100)
            ->get()
            ->map(fn (Payment $payment): array => PaymentPresenter::forAdmin($payment))
            ->all();

        $totalPaidAmount = (int) Payment::query()
            ->where('status', Payment::STATUS_PAID)
            ->sum('amount');
        $paidCount = Payment::query()
            ->where('status', Payment::STATUS_PAID)
            ->count();
        $pendingCount = Payment::query()
            ->where('status', Payment::STATUS_PENDING)
            ->count();

        return Inertia::render('super-admin/payments/index', [
            'payments' => $payments,
            'filters' => [
                'status' => $activeStatus,
                'search' => $search,
            ],
            'summary' => [
                'total_paid_amount' => $totalPaidAmount,
                'paid_count' => $paidCount,
                'pending_count' => $pendingCount,
            ],
        ]);
    }

    public function invoice(string $centralHost, Payment $payment): Response
    {
        $payment->load(['tenant.domains', 'tenant.owner']);

        return Inertia::render('super-admin/payments/invoice', [
            'payment' => PaymentPresenter::forAdmin($payment),
            'plan' => [
                'code' => config('billing.plan.code'),
                'name' => config('billing.plan.name'),
                'price' => (int) config('billing.plan.price'),
                'currency' => config('billing.plan.currency'),
                'interval_days' => (int) config('billing.plan.interval_days'),
            ],
        ]);
    }
}
