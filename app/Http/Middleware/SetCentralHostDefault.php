<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;
use Symfony\Component\HttpFoundation\Response;

/**
 * Central routes use a {centralHost} domain parameter. Align the URL
 * generator default with the actual request host so route() produces
 * same-host URLs (works on saas-toko-online.test, localhost, and tests).
 */
class SetCentralHostDefault
{
    public function handle(Request $request, Closure $next): Response
    {
        $centralDomains = config('tenancy.identification.central_domains', config('tenancy.central_domains', []));

        if (! tenancy()->initialized && in_array($request->getHost(), $centralDomains, true)) {
            URL::defaults(['centralHost' => $request->getHost()]);
        }

        return $next($request);
    }
}
