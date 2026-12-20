<?php

namespace App\Http\Middleware;

use App\Services\RecaptchaVerifier;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;

class VerifyRecaptcha
{
    /**
     * Fortify POST endpoints guarded by reCAPTCHA when configured.
     *
     * @var array<int, string>
     */
    private const PROTECTED_ROUTES = ['login.store', 'register.store', 'password.email'];

    public function handle(Request $request, Closure $next): Response
    {
        $verifier = app(RecaptchaVerifier::class);

        if ($verifier->enabled()
            && $request->isMethod('post')
            && in_array($request->route()?->getName(), self::PROTECTED_ROUTES, true)) {
            $token = $request->input('g-recaptcha-response');

            if (! $verifier->verify(is_string($token) ? $token : null, $request->ip())) {
                throw ValidationException::withMessages([
                    'recaptcha' => 'Verifikasi keamanan gagal. Silakan centang "Saya bukan robot" lalu coba lagi.',
                ]);
            }
        }

        return $next($request);
    }
}
