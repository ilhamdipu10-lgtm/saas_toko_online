<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Stancl\Tenancy\Database\Concerns\HasDatabase;
use Stancl\Tenancy\Database\Concerns\HasDomains;
use Stancl\Tenancy\Database\Contracts\TenantWithDatabase;
use Stancl\Tenancy\Database\Models\Tenant as BaseTenant;

/**
 * A tenant is one online store on the platform. Each tenant has its own
 * SQLite database (created/migrated by stancl/tenancy jobs) and one domain
 * of the form {subdomain}.{domain_suffix}.
 *
 * @property string $id
 * @property int|null $owner_id
 * @property string $name
 * @property string $plan
 * @property string|null $description
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Tenant extends BaseTenant implements TenantWithDatabase
{
    use HasDatabase, HasDomains;

    /**
     * Real database columns (everything else is virtualized into the
     * `data` JSON column by stancl/virtualcolumn).
     *
     * @return array<int, string>
     */
    public static function getCustomColumns(): array
    {
        return ['id', 'owner_id', 'name', 'plan', 'description', 'created_at', 'updated_at'];
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function primaryDomain(): ?string
    {
        $domain = $this->domains->first();

        return $domain?->domain;
    }

    public function storeUrl(): string
    {
        $domain = $this->primaryDomain();

        return $domain ? 'http://'.$domain : '#';
    }
}
