<?php

use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\OverviewController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\SettingsController;
use App\Http\Controllers\Admin\TemplateController;
use App\Http\Controllers\Auth\SocialiteController;
use App\Http\Controllers\BillingController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\LandingController;
use App\Http\Controllers\StoreController;
use App\Http\Controllers\SuperAdmin\PaymentController as SuperAdminPaymentController;
use App\Http\Controllers\SuperAdmin\StoreController as SuperAdminStoreController;
use App\Http\Controllers\Webhooks\DokuWebhookController;
use Illuminate\Support\Facades\Route;

/**
 * DOKU webhook endpoint accepts both the central domains and public tunnel
 * hosts used during local testing (e.g. Dev Tunnels). Signature validation
 * inside DokuWebhookController authenticates every payload.
 */
Route::post('webhooks/doku', DokuWebhookController::class)
    ->middleware('throttle:120,1')
    ->name('webhooks.doku');

/**
 * Central (platform) routes. The domain constraint keeps them on the
 * central hosts only, so tenant storefront routes own the subdomains.
 */
Route::domain('{centralHost}')
    ->where(['centralHost' => '(saas-toko-online\.test|tokoku\.com|localhost|127\.0\.0\.1)'])
    ->group(function (): void {
        Route::get('/', LandingController::class)->name('home');

        Route::middleware(['guest', 'throttle:10,1'])->group(function (): void {
            Route::get('auth/google', [SocialiteController::class, 'redirectToGoogle'])->name('auth.google');
            Route::get('auth/google/callback', [SocialiteController::class, 'handleGoogleCallback'])->name('auth.google.callback');
        });

        Route::middleware(['auth', 'verified'])->group(function (): void {
            Route::get('dashboard', DashboardController::class)->name('dashboard');

            Route::get('stores/create', [StoreController::class, 'create'])->name('stores.create');
            Route::post('stores', [StoreController::class, 'store'])->name('stores.store');

            Route::prefix('stores/{tenant}')
                ->middleware('tenant.owner')
                ->group(function (): void {
                    Route::get('/', OverviewController::class)->name('stores.show');
                    Route::delete('/', [StoreController::class, 'destroy'])->name('stores.destroy');

                    Route::get('billing', [BillingController::class, 'show'])->name('stores.billing.show');
                    Route::get('billing/invoices/{payment}', [BillingController::class, 'invoice'])->name('stores.billing.invoice');
                    Route::post('billing/checkout', [BillingController::class, 'checkout'])
                        ->middleware('throttle:10,1')
                        ->name('stores.billing.checkout');
                    Route::post('billing/sync', [BillingController::class, 'sync'])
                        ->middleware('throttle:15,1')
                        ->name('stores.billing.sync');

                    Route::get('products', [ProductController::class, 'index'])->name('stores.products.index');
                    Route::get('products/create', [ProductController::class, 'create'])->name('stores.products.create');
                    Route::post('products', [ProductController::class, 'store'])->name('stores.products.store');
                    Route::get('products/{product}/edit', [ProductController::class, 'edit'])->name('stores.products.edit');
                    Route::put('products/{product}', [ProductController::class, 'update'])->name('stores.products.update');
                    Route::delete('products/{product}', [ProductController::class, 'destroy'])->name('stores.products.destroy');

                    Route::get('categories', [CategoryController::class, 'index'])->name('stores.categories.index');
                    Route::post('categories', [CategoryController::class, 'store'])->name('stores.categories.store');
                    Route::put('categories/{category}', [CategoryController::class, 'update'])->name('stores.categories.update');
                    Route::delete('categories/{category}', [CategoryController::class, 'destroy'])->name('stores.categories.destroy');

                    Route::get('orders', [OrderController::class, 'index'])->name('stores.orders.index');
                    Route::get('orders/{order}', [OrderController::class, 'show'])->name('stores.orders.show');
                    Route::patch('orders/{order}/status', [OrderController::class, 'updateStatus'])->name('stores.orders.status');

                    Route::get('settings', [SettingsController::class, 'edit'])->name('stores.settings.edit');
                    Route::put('settings', [SettingsController::class, 'update'])->name('stores.settings.update');

                    Route::get('templates', [TemplateController::class, 'index'])->name('stores.templates.index');
                    Route::put('templates', [TemplateController::class, 'update'])->name('stores.templates.update');
                });
        });

        Route::middleware(['auth', 'verified', 'admin'])
            ->prefix('admin')
            ->name('admin.')
            ->group(function (): void {
                Route::get('/', fn () => redirect()->route('admin.stores.index'))->name('home');
                Route::get('stores', [SuperAdminStoreController::class, 'index'])->name('stores.index');
                Route::post('stores/{tenant}/extend', [SuperAdminStoreController::class, 'extend'])->name('stores.extend');
                Route::post('stores/{tenant}/suspend', [SuperAdminStoreController::class, 'suspend'])->name('stores.suspend');
                Route::post('stores/{tenant}/activate', [SuperAdminStoreController::class, 'activate'])->name('stores.activate');

                Route::get('payments', [SuperAdminPaymentController::class, 'index'])->name('payments.index');
                Route::get('payments/{payment}/invoice', [SuperAdminPaymentController::class, 'invoice'])->name('payments.invoice');
            });

        require __DIR__.'/settings.php';
    });
