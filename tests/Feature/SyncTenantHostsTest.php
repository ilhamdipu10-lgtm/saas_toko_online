<?php

use App\Models\Tenant;
use App\Models\User;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;

function createHostSyncTenant(User $owner, string $subdomain): Tenant
{
    $tenant = Tenant::create([
        'owner_id' => $owner->id,
        'name' => 'Toko '.ucfirst($subdomain),
        'plan' => 'standard',
    ]);
    $tenant->createDomain(['domain' => $subdomain.'.'.config('tenancy.domain_suffix')]);

    return $tenant;
}

test('tenancy:sync-hosts dry-run lists registered tenant domains without executing processes', function () {
    Process::fake();

    $owner = User::factory()->create();
    $tenant = createHostSyncTenant($owner, 'uji-dry-run');
    $expectedDomain = 'uji-dry-run.'.config('tenancy.domain_suffix');

    try {
        $this->artisan('tenancy:sync-hosts', ['--dry-run' => true])
            ->expectsOutputToContain($expectedDomain)
            ->assertExitCode(0);

        Process::assertNothingRan();
    } finally {
        $tenant->delete();
    }
});

test('tenancy:sync-hosts links missing test domains via Herd CLI without touching already linked ones', function () {
    $owner = User::factory()->create();
    $existing = createHostSyncTenant($owner, 'sudah-link');
    $missing = createHostSyncTenant($owner, 'belum-link');

    $suffix = (string) config('tenancy.domain_suffix');
    $existingDomain = 'sudah-link.'.$suffix;
    $missingDomain = 'belum-link.'.$suffix;
    $missingSiteName = str_replace('.test', '', $missingDomain);

    Process::fake(function ($process) use ($existingDomain) {
        if ($process->command === ['herd', 'links']) {
            return Process::result(output: "| http://{$existingDomain} |");
        }

        return Process::result(output: 'Linked successfully');
    });

    try {
        $this->artisan('tenancy:sync-hosts')
            ->assertExitCode(0);

        Process::assertRan(fn ($process): bool => $process->command === ['herd', 'link', $missingSiteName]);
        Process::assertNotRan(fn ($process): bool => $process->command === ['herd', 'link', str_replace('.test', '', $existingDomain)]);
    } finally {
        $existing->delete();
        $missing->delete();
    }
});

test('tenancy:sync-hosts writes idempotent hosts block when using hosts-only mode', function () {
    $owner = User::factory()->create();
    $tenant = createHostSyncTenant($owner, 'toko-hosts-uji');
    $suffix = (string) config('tenancy.domain_suffix');
    $domain = 'toko-hosts-uji.'.$suffix;

    $tempHosts = tempnam(sys_get_temp_dir(), 'tokoku-hosts-');
    expect($tempHosts)->not->toBeFalse();
    File::put((string) $tempHosts, "127.0.0.1 localhost\n127.0.0.1 already-present.test\n");

    try {
        $this->artisan('tenancy:sync-hosts', [
            '--hosts-only' => true,
            '--hosts-path' => (string) $tempHosts,
        ])->assertExitCode(0);

        $content = File::get((string) $tempHosts);
        expect($content)->toContain('# Tokoku Tenancy Hosts')
            ->toContain("127.0.0.1 {$domain}")
            ->toContain('# End Tokoku Tenancy Hosts');

        // Running again must not duplicate entries.
        $this->artisan('tenancy:sync-hosts', [
            '--hosts-only' => true,
            '--hosts-path' => (string) $tempHosts,
        ])->assertExitCode(0);

        $secondContent = File::get((string) $tempHosts);
        expect(substr_count($secondContent, "127.0.0.1 {$domain}"))->toBe(1);
    } finally {
        @unlink((string) $tempHosts);
        $tenant->delete();
    }
});
