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
     * Validate and create a newly registered user along with their single store.
     *
     * @param  array<string, mixed>  $input
     */
    public function create(array $input): User
    {
        $rawSubdomain = is_string($input['subdomain'] ?? null)
            ? trim(strtolower($input['subdomain']))
            : '';

        $normalized = [
            ...$input,
            'subdomain' => $rawSubdomain,
        ];

        $rules = [
            ...$this->profileRules(),
            'password' => $this->passwordRules(),
            'subdomain' => ['required', ...$this->provisioner->subdomainRules()],
            'store_name' => ['nullable', 'string', 'max:80'],
            'plan' => ['nullable', Rule::in(['standard'])],
        ];

        $validated = Validator::make($normalized, $rules)->validate();

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
        ]);

        $storeName = isset($validated['store_name']) && trim((string) $validated['store_name']) !== ''
            ? trim((string) $validated['store_name'])
            : $this->provisioner->defaultStoreName($validated['subdomain']);

        try {
            $tenant = $this->provisioner->provision(
                owner: $user,
                name: $storeName,
                subdomain: $validated['subdomain'],
                plan: 'standard',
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

        return $user;
    }
}
