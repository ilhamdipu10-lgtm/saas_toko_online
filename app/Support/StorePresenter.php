<?php

namespace App\Support;

use App\Models\Tenant;
use App\Services\SubscriptionService;

class StorePresenter
{
    /**
     * @return array<string, mixed>
     */
    public static function from(Tenant $tenant): array
    {
        $subscription = $tenant->relationLoaded('subscription')
            ? $tenant->subscription
            : $tenant->subscription()->first();

        $subscription ??= app(SubscriptionService::class)->ensureForTenant($tenant);

        return [
            'id' => $tenant->id,
            'name' => $tenant->name,
            'plan' => $tenant->plan,
            'description' => $tenant->description,
            'url' => $tenant->storeUrl(),
            'domain' => $tenant->primaryDomain(),
            'subscription' => $subscription->toSummary(),
        ];
    }
}
