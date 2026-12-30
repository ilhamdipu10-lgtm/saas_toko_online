<?php

namespace App\Http\Middleware;

use App\Models\Subscription;
use App\Models\Tenant;
use App\Services\SubscriptionService;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class EnsureSubscriptionActive
{
    public function __construct(private readonly SubscriptionService $subscriptions) {}

    public function handle(Request $request, Closure $next): Response
    {
        $tenantId = tenant('id');

        if (! is_string($tenantId) || $tenantId === '') {
            return $next($request);
        }

        $subscription = Subscription::query()->where('tenant_id', $tenantId)->first();

        if ($subscription === null) {
            $tenant = Tenant::find($tenantId);
            $subscription = $tenant !== null ? $this->subscriptions->ensureForTenant($tenant) : null;
        }

        if ($subscription !== null && ! $subscription->isStorefrontAccessible()) {
            if ($request->expectsJson()) {
                return response()->json([
                    'message' => 'Langganan toko ini sedang tidak aktif.',
                ], 402);
            }

            return Inertia::render('storefront/suspended', [
                'subscriptionStatus' => $subscription->status,
                'subscriptionStatusLabel' => $subscription->statusLabel(),
            ])->toResponse($request);
        }

        return $next($request);
    }
}
