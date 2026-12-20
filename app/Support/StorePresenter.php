<?php

namespace App\Support;

use App\Models\Tenant;

class StorePresenter
{
    /**
     * @return array{id: string, name: string, plan: string, description: string|null, url: string, domain: string|null}
     */
    public static function from(Tenant $tenant): array
    {
        return [
            'id' => $tenant->id,
            'name' => $tenant->name,
            'plan' => $tenant->plan,
            'description' => $tenant->description,
            'url' => $tenant->storeUrl(),
            'domain' => $tenant->primaryDomain(),
        ];
    }
}
