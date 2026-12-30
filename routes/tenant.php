<?php

declare(strict_types=1);

use App\Http\Controllers\Storefront\CartController;
use App\Http\Controllers\Storefront\CheckoutController;
use App\Http\Controllers\Storefront\HomeController;
use App\Http\Controllers\Storefront\ProductController;
use App\Http\Middleware\EnsureSubscriptionActive;
use Illuminate\Support\Facades\Route;
use Stancl\Tenancy\Middleware;

/**
 * Tenant (storefront) routes. These only run on tenant subdomains such as
 * demo.saas-toko-online.test; InitializeTenancyByDomain switches the
 * database connection to that tenant's own database.
 */
Route::middleware([
    'web',
    Middleware\InitializeTenancyByDomain::class,
    Middleware\PreventAccessFromUnwantedDomains::class,
    Middleware\ScopeSessions::class,
    EnsureSubscriptionActive::class,
])->group(function (): void {
    Route::get('/', HomeController::class)->name('storefront.home');
    Route::get('/product/{product}', [ProductController::class, 'show'])->name('storefront.product');

    Route::get('/cart', [CartController::class, 'index'])->name('storefront.cart');
    Route::post('/cart/add', [CartController::class, 'add'])->name('storefront.cart.add');
    Route::post('/cart/update', [CartController::class, 'update'])->name('storefront.cart.update');
    Route::delete('/cart/remove/{product}', [CartController::class, 'remove'])->name('storefront.cart.remove');

    Route::post('/checkout', [CheckoutController::class, 'store'])->name('storefront.checkout.store');
    Route::get('/checkout/success/{order}', [CheckoutController::class, 'success'])->name('storefront.checkout.success');
});
