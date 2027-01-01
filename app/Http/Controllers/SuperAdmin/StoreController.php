<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\Subscription;
use App\Models\Tenant;
use App\Services\SubscriptionService;
use App\Support\PaymentPresenter;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class StoreController extends Controller
{
    public function __construct(private readonly SubscriptionService $subscriptions) {}

    public function index(): Response
    {
        $stores = Tenant::query()
            ->with(['domains', 'owner', 'subscription'])
            ->latest()
            ->get()
            ->map(function (Tenant $tenant): array {
                $subscription = $tenant->subscription ?? $this->subscriptions->ensureForTenant($tenant);

                return [
                    'id' => $tenant->id,
                    'name' => $tenant->name,
                    'domain' => $tenant->primaryDomain(),
                    'owner_name' => $tenant->owner?->name,
                    'owner_email' => $tenant->owner?->email,
                    'created_at' => $tenant->created_at?->format('d M Y'),
                    'subscription' => $subscription->toSummary(),
                ];
            })
            ->all();

        $activeStores = collect($stores)
            ->filter(fn (array $store): bool => $store['subscription']['status'] === Subscription::STATUS_ACTIVE)
            ->count();
        $price = (int) config('billing.plan.price');

        $recentPayments = Payment::query()
            ->with(['tenant.domains', 'tenant.owner'])
            ->latest()
            ->limit(10)
            ->get()
            ->map(fn (Payment $payment): array => PaymentPresenter::forAdmin($payment))
            ->all();

        $totalRevenue = (int) Payment::query()
            ->where('status', Payment::STATUS_PAID)
            ->sum('amount');

        return Inertia::render('super-admin/stores/index', [
            'stores' => $stores,
            'recentPayments' => $recentPayments,
            'summary' => [
                'total_stores' => count($stores),
                'active_stores' => $activeStores,
                'estimated_mrr' => $activeStores * $price,
                'total_revenue' => $totalRevenue,
            ],
            'plan' => [
                'name' => config('billing.plan.name'),
                'price' => $price,
                'interval_days' => (int) config('billing.plan.interval_days'),
            ],
        ]);
    }

    public function extend(string $centralHost, Tenant $tenant): RedirectResponse
    {
        $subscription = $this->subscriptions->ensureForTenant($tenant);
        $subscription = $this->subscriptions->extendManually($subscription);

        return back()->with('success', 'Langganan "'.$tenant->name.'" diperpanjang sampai '.$subscription->ends_at?->format('d M Y H:i').'.');
    }

    public function suspend(string $centralHost, Tenant $tenant): RedirectResponse
    {
        $subscription = $this->subscriptions->ensureForTenant($tenant);
        $this->subscriptions->suspend($subscription);

        return back()->with('success', 'Toko "'.$tenant->name.'" ditangguhkan.');
    }

    public function activate(string $centralHost, Tenant $tenant): RedirectResponse
    {
        $subscription = $this->subscriptions->ensureForTenant($tenant);
        $this->subscriptions->activate($subscription);

        return back()->with('success', 'Toko "'.$tenant->name.'" diaktifkan kembali.');
    }
}
