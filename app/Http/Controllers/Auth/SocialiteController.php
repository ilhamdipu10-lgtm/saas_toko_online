<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;
use Throwable;

class SocialiteController extends Controller
{
    public function redirectToGoogle(): RedirectResponse
    {
        if (blank(config('services.google.client_id'))) {
            return redirect()->route('login')
                ->with('error', 'Login Google belum dikonfigurasi di server ini.');
        }

        $driver = Socialite::driver('google')->scopes(['openid', 'email', 'profile']);
        $redirect = config('services.google.redirect');

        if (is_string($redirect) && $redirect !== '' && ! str_starts_with($redirect, 'http')) {
            $driver = $driver->redirectUrl(url($redirect));
        }

        return $driver->redirect();
    }

    public function handleGoogleCallback(Request $request): RedirectResponse
    {
        try {
            $socialUser = Socialite::driver('google')->user();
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

        return redirect()->intended(route('dashboard'));
    }
}
