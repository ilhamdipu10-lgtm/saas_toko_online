<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('tenants')->update(['plan' => 'standard']);

        $trialDays = (int) config('billing.trial_days', 14);
        $trialEndsAt = now()->addDays($trialDays);
        $now = now();

        $existingTenantIds = DB::table('subscriptions')->pluck('tenant_id')->all();
        $tenantIds = DB::table('tenants')->pluck('id')->all();

        foreach (array_diff($tenantIds, $existingTenantIds) as $tenantId) {
            DB::table('subscriptions')->insert([
                'tenant_id' => $tenantId,
                'plan' => 'standard',
                'status' => 'trialing',
                'price' => (int) config('billing.plan.price', 19900),
                'currency' => (string) config('billing.plan.currency', 'IDR'),
                'trial_ends_at' => $trialEndsAt,
                'ends_at' => $trialEndsAt,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }
    }

    public function down(): void
    {
        DB::table('tenants')->update(['plan' => 'starter']);
    }
};
