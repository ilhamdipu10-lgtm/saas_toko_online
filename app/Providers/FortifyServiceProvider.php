<?php

namespace App\Providers;

use App\Actions\Fortify\CreateNewUser;
use App\Actions\Fortify\ResetUserPassword;
use App\Services\StoreProvisioner;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Laravel\Fortify\Contracts\LoginResponse;
use Laravel\Fortify\Contracts\RegisterResponse;
use Laravel\Fortify\Contracts\TwoFactorLoginResponse;
use Laravel\Fortify\Features;
use Laravel\Fortify\Fortify;

class FortifyServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $redirectResponse = new class implements LoginResponse, RegisterResponse, TwoFactorLoginResponse
        {
            public function toResponse($request): JsonResponse|RedirectResponse
            {
                if ($request->wantsJson()) {
                    return new JsonResponse(['two_factor' => false], 200);
                }

                $user = $request->user();

                if ($user?->isAdmin()) {
                    return redirect()->route('admin.stores.index');
                }

                if ($store = $user?->tenants()->first()) {
                    return redirect()->intended(route('stores.show', $store, absolute: false));
                }

                return redirect()->route('stores.create');
            }
        };

        $this->app->instance(LoginResponse::class, $redirectResponse);
        $this->app->instance(TwoFactorLoginResponse::class, $redirectResponse);
        $this->app->instance(RegisterResponse::class, $redirectResponse);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureActions();
        $this->configureViews();
        $this->configureRateLimiting();
    }

    /**
     * Configure Fortify actions.
     */
    private function configureActions(): void
    {
        Fortify::resetUserPasswordsUsing(ResetUserPassword::class);
        Fortify::createUsersUsing(CreateNewUser::class);
    }

    /**
     * Configure Fortify views.
     */
    private function configureViews(): void
    {
        Fortify::loginView(function (Request $request) {
            $provisioner = app(StoreProvisioner::class);

            return Inertia::render('auth/login', [
                'canResetPassword' => Features::enabled(Features::resetPasswords()),
                'status' => $request->session()->get('status'),
                'error' => $request->session()->get('error'),
                'googleEnabled' => ! blank(config('services.google.client_id')),
                'claimedSubdomain' => $provisioner->sanitizeSubdomain($request->query('subdomain')),
                'claimedPlan' => 'standard',
            ]);
        });

        Fortify::resetPasswordView(fn (Request $request) => Inertia::render('auth/reset-password', [
            'email' => $request->email,
            'token' => $request->route('token'),
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ]));

        Fortify::requestPasswordResetLinkView(fn (Request $request) => Inertia::render('auth/forgot-password', [
            'status' => $request->session()->get('status'),
        ]));

        Fortify::verifyEmailView(fn (Request $request) => Inertia::render('auth/verify-email', [
            'status' => $request->session()->get('status'),
        ]));

        Fortify::registerView(function (Request $request) {
            $provisioner = app(StoreProvisioner::class);
            $claimedSubdomain = $provisioner->sanitizeSubdomain($request->query('subdomain'));
            $claimedPlan = 'standard';
            $subdomainError = $claimedSubdomain !== null
                ? $provisioner->validateSubdomainAvailability($claimedSubdomain)
                : null;

            return Inertia::render('auth/register', [
                'passwordRules' => Password::defaults()->toPasswordRulesString(),
                'googleEnabled' => ! blank(config('services.google.client_id')),
                'claimedSubdomain' => $claimedSubdomain,
                'claimedPlan' => $claimedPlan,
                'domainSuffix' => config('tenancy.domain_suffix'),
                'subdomainError' => $subdomainError,
            ]);
        });

        Fortify::twoFactorChallengeView(fn () => Inertia::render('auth/two-factor-challenge'));

        Fortify::confirmPasswordView(fn () => Inertia::render('auth/confirm-password'));
    }

    /**
     * Configure rate limiting.
     */
    private function configureRateLimiting(): void
    {
        RateLimiter::for('two-factor', function (Request $request) {
            return Limit::perMinute(5)->by($request->session()->get('login.id'));
        });

        RateLimiter::for('login', function (Request $request) {
            $throttleKey = Str::transliterate(Str::lower($request->input(Fortify::username())).'|'.$request->ip());

            return Limit::perMinute(5)->by($throttleKey);
        });

        RateLimiter::for('passkeys', function (Request $request) {
            return Limit::perMinute(10)->by(
                ($request->input('credential.id') ?: $request->session()->getId()).'|'.$request->ip(),
            );
        });
    }
}
