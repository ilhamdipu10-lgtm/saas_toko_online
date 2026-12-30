<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\User;
use App\Services\StoreProvisioner;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Contracts\CreatesNewUsers;
use Throwable;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    public function __construct(public StoreProvisioner $provisioner) {}

    /**
     * Validate and create a newly registered user, optionally provisioning a claimed store.
     *
     * @param  array<string, mixed>  $input
     */
    public function create(array $input): User
    {
        $rawSubdomain = $this->provisioner->sanitizeSubdomain($input['subdomain'] ?? null);
        $hasClaimedSubdomain = is_string($input['subdomain'] ?? null) && trim($input['subdomain']) !== '';

        $rules = [
            ...$this->profileRules(),
            'password' => $this->passwordRules(),
        ];

        $normalized = $input;

        if ($hasClaimedSubdomain) {
            $normalized['subdomain'] = $rawSubdomain ?? trim(strtolower((string) $input['subdomain']));
            $rules['subdomain'] = ['required', ...$this->provisioner->subdomainRules()];
            $rules['store_name'] = ['nullable', 'string', 'max:80'];
            $rules['plan'] = ['nullable', Rule::in(['starter', 'pro', 'business'])];
        }

        $validated = Validator::make($normalized, $rules)->validate();

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
        ]);

        if ($hasClaimedSubdomain && isset($validated['subdomain'])) {
            $storeName = isset($validated['store_name']) && trim((string) $validated['store_name']) !== ''
                ? trim((string) $validated['store_name'])
                : $this->provisioner->defaultStoreName($validated['subdomain']);

            $plan = isset($validated['plan']) && in_array($validated['plan'], ['starter', 'pro', 'business'], true)
                ? (string) $validated['plan']
                : 'starter';

            try {
                $tenant = $this->provisioner->provision(
                    owner: $user,
                    name: $storeName,
                    subdomain: $validated['subdomain'],
                    plan: $plan,
                );

                session()->flash(
                    'success',
                    'Akun & toko "'.$tenant->name.'" berhasil didaftarkan di '.$tenant->primaryDomain(),
                );
            } catch (Throwable $e) {
                report($e);
                $user->delete();

                throw ValidationException::withMessages([
                    'subdomain' => 'Gagal mendaftarkan toko. Silakan coba beberapa saat lagi.',
                ]);
            }
        }

        return $user;
    }
}
