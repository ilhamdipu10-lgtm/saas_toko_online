<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Guards central store-admin routes: only the user who owns the store
 * (tenants.owner_id) may manage it.
 */
class EnsureTenantOwner
{
    public function handle(Request $request, Closure $next): Response
    {
        $tenant = $request->route('tenant');

        if ($tenant === null || (int) $tenant->owner_id !== (int) $request->user()?->id) {
            abort(403, 'Anda tidak memiliki akses ke toko ini.');
        }

        return $next($request);
    }
}
