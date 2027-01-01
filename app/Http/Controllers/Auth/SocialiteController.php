<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\StoreProvisioner;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\AbstractProvider;
use Throwable;

class SocialiteController extends Controller
{
    public function redirectToGoogle(Request $request, StoreProvisioner $provisioner): RedirectResponse
    {
        if (blank(config('services.google.client_id'))) {
            return redirect()->route('login')
                ->with('error', 'Login Google belum dikonfigurasi di server ini.');
        }

        $claimedSubdomain = $provisioner->sanitizeSubdomain($request->query('subdomain'));
        if ($claimedSubdomain !== null) {
            $storeName = $request->query('store_name');

            $request->session()->put('claimed_subdomain', $claimedSubdomain);
            $request->session()->put('claimed_plan', 'standard');
            $request->session()->put(
                'claimed_store_name',
                is_string($storeName) ? Str::limit(trim($storeName), 80, '') : null,
            );
        } else {
            $request->session()->forget(['claimed_subdomain', 'claimed_plan', 'claimed_store_name']);
        }

        $driver = Socialite::driver('google')->scopes(['openid', 'email', 'profile']);
        $redirect = config('services.google.redirect');

        if (is_string($redirect) && $redirect !== '' && ! str_starts_with($redirect, 'http')) {
            $driver = $driver->redirectUrl(url($redirect));
        }

        return $driver->redirect();
    }

    public function handleGoogleCallback(Request $request, StoreProvisioner $provisioner): RedirectResponse
    {
        $driver = Socialite::driver('google');
        $redirect = config('services.google.redirect');

        if (
            is_string($redirect)
            && $redirect !== ''
            && ! str_starts_with($redirect, 'http')
            && $driver instanceof AbstractProvider
        ) {
            $driver = $driver->redirectUrl(url($redirect));
        }

        try {
            $socialUser = $driver->user();
        } catch (Throwable) {
            return redirect()->route('login')
                ->with('error', 'Login Google gagal. Silakan coba lagi.');
        }

        $googleId = $socialUser->getId();
        $email = $socialUser->getEmail();
        $emailVerified = (bool) ($socialUser->getRaw()['email_verified'] ?? false);

        $user = User::where('google_id', $googleId)->first();

        if ($user === null) {
            // Linking/creating accounts by email is only safe when Google
            // reports the email address itself as verified.
            if (! $email || ! $emailVerified) {
                return redirect()->route('login')
                    ->with('error', 'Email Google belum terverifikasi. Gunakan login email/password.');
            }

            $user = User::where('email', $email)->first();

            if ($user !== null) {
                $user->forceFill(['google_id' => $googleId]);
                if ($user->email_verified_at === null) {
                    $user->forceFill(['email_verified_at' => now()]);
                }
                $user->save();
            } else {
                try {
                    $user = User::create([
                        'name' => $socialUser->getName() ?: Str::before($email, '@'),
                        'email' => $email,
                        'google_id' => $googleId,
                        'password' => Str::random(48),
                    ]);
                    $user->forceFill(['email_verified_at' => now()])->save();
                } catch (QueryException) {
                    // Lost a race with a concurrent callback for the same account.
                    $user = User::where('google_id', $googleId)->first()
                        ?? User::where('email', $email)->first();

                    if ($user === null) {
                        return redirect()->route('login')
                            ->with('error', 'Login Google gagal. Silakan coba lagi.');
                    }
                }
            }
        }

        Auth::login($user);
        $request->session()->regenerate();

        $claimedSubdomain = $request->session()->pull('claimed_subdomain');
        $request->session()->pull('claimed_plan', 'standard');
        $claimedStoreName = $request->session()->pull('claimed_store_name');

        if (is_string($claimedSubdomain) && $claimedSubdomain !== '') {
            if ($existingStore = $user->tenants()->first()) {
                return redirect()->route('stores.show', $existingStore)
                    ->with('error', 'Akun ini sudah memiliki 1 toko. Satu akun hanya dapat memiliki 1 toko.');
            }

            $availabilityError = $provisioner->validateSubdomainAvailability($claimedSubdomain);
            if ($availabilityError !== null) {
                return redirect()->route('stores.create', ['subdomain' => $claimedSubdomain])
                    ->with('error', $availabilityError);
            }

            $storeName = is_string($claimedStoreName) && trim($claimedStoreName) !== ''
                ? trim($claimedStoreName)
                : $provisioner->defaultStoreName($claimedSubdomain);
            try {
                $tenant = $provisioner->provision(
                    owner: $user,
                    name: $storeName,
                    subdomain: $claimedSubdomain,
                    plan: 'standard',
                );

                return redirect()->route('stores.show', $tenant)
                    ->with('success', 'Toko "'.$tenant->name.'" berhasil didaftarkan di '.$tenant->primaryDomain());
            } catch (Throwable $e) {
                report($e);

                return redirect()->route('stores.create', ['subdomain' => $claimedSubdomain])
                    ->with('error', 'Gagal mendaftarkan toko. Silakan coba lagi.');
            }
        }

        if ($user->isAdmin()) {
            return redirect()->route('admin.stores.index');
        }

        if ($existingStore = $user->tenants()->first()) {
            return redirect()->intended(route('stores.show', $existingStore));
        }

        return redirect()->route('stores.create');
    }
}
