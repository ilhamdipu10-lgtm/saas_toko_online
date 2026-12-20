<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Model;

/**
 * Single-row-per-tenant store profile (branding, WhatsApp, address).
 */
class StoreSetting extends Model
{
    protected $guarded = [];
}
