<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __invoke(Request $request): RedirectResponse
    {
        $user = $request->user();

        if ($user?->isAdmin()) {
            return redirect()->route('admin.stores.index');
        }

        if ($store = $user?->tenants()->first()) {
            return redirect()->route('stores.show', $store);
        }

        return redirect()->route('stores.create');
    }
}
