<?php

namespace App\Console\Commands;

use App\Models\Domain;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Str;

class SyncTenantHosts extends Command
{
    private const BLOCK_START = '# Tokoku Tenancy Hosts';

    private const BLOCK_END = '# End Tokoku Tenancy Hosts';

    protected $signature = 'tenancy:sync-hosts
        {--hosts-only : Tulis langsung ke file hosts OS tanpa Laravel Herd CLI}
        {--hosts-path= : Lokasi file hosts kustom}
        {--dry-run : Tampilkan daftar domain tanpa mengubah sistem}';

    protected $description = 'Sinkronkan subdomain toko tenant ke Laravel Herd atau file hosts lokal agar etalase dapat dibuka';

    public function handle(): int
    {
        $domains = $this->collectValidDomains();

        if ($domains === []) {
            $this->info('Belum ada domain toko yang perlu disinkronkan.');

            return self::SUCCESS;
        }

        if ((bool) $this->option('dry-run')) {
            $this->info('Daftar domain toko terdaftar:');
            foreach ($domains as $domain) {
                $this->line("  127.0.0.1 {$domain}");
            }

            return self::SUCCESS;
        }

        if (! (bool) $this->option('hosts-only') && $this->shouldUseHerd($domains)) {
            $herdResult = $this->syncViaHerd($domains);
            if ($herdResult !== null) {
                return $herdResult;
            }
        }

        return $this->syncViaHostsFile($domains);
    }

    /**
     * Collect and strictly validate central & tenant domains.
     *
     * @return array<int, string>
     */
    private function collectValidDomains(): array
    {
        $domains = Domain::query()
            ->orderBy('domain')
            ->pluck('domain')
            ->all();

        $suffix = strtolower(trim((string) config('tenancy.domain_suffix', '')));
        if ($suffix !== '' && str_ends_with($suffix, '.test')) {
            $domains[] = $suffix;
        }

        $validated = [];

        foreach ($domains as $domain) {
            if (! is_string($domain)) {
                continue;
            }

            $normalized = strtolower(trim($domain));
            if ($this->isValidHostname($normalized)) {
                $validated[$normalized] = $normalized;
            } else {
                $this->warn("Melewati domain tidak valid: {$domain}");
            }
        }

        return array_values($validated);
    }

    private function isValidHostname(string $domain): bool
    {
        return preg_match('/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/', $domain) === 1;
    }

    /**
     * @param  array<int, string>  $domains
     */
    private function shouldUseHerd(array $domains): bool
    {
        foreach ($domains as $domain) {
            if (str_ends_with($domain, '.test')) {
                return true;
            }
        }

        return false;
    }

    /**
     * Register missing .test domains through Laravel Herd so its helper service updates hosts & nginx.
     *
     * @param  array<int, string>  $domains
     */
    private function syncViaHerd(array $domains): ?int
    {
        $linksCheck = Process::path(base_path())->timeout(15)->run(['herd', 'links']);

        if (! $linksCheck->successful()) {
            return null;
        }

        $existingLinks = $this->parseHerdLinks($linksCheck->output());
        $linkedCount = 0;
        $skippedCount = 0;
        $failedDomains = [];

        foreach ($domains as $domain) {
            if (! str_ends_with($domain, '.test')) {
                continue;
            }

            if (in_array($domain, $existingLinks, true)) {
                $skippedCount++;

                continue;
            }

            $siteName = Str::beforeLast($domain, '.test');
            $result = Process::path(base_path())->timeout(30)->run(['herd', 'link', $siteName]);

            if ($result->successful()) {
                $linkedCount++;
                $this->line("  [+] Herd link: http://{$domain}");
            } else {
                $failedDomains[] = $domain;
                $this->warn("  [!] Gagal link {$domain}: ".trim($result->errorOutput() ?: $result->output()));
            }
        }

        if ($failedDomains !== []) {
            return self::FAILURE;
        }

        $this->info("Sinkronisasi Herd selesai: {$linkedCount} domain baru ditautkan, {$skippedCount} sudah aktif.");

        return self::SUCCESS;
    }

    /**
     * @return array<int, string>
     */
    private function parseHerdLinks(string $output): array
    {
        preg_match_all('/https?:\/\/([a-z0-9.-]+\.test)/i', $output, $matches);

        return array_values(array_unique(array_map('strtolower', $matches[1] ?? [])));
    }

    /**
     * @param  array<int, string>  $domains
     */
    private function syncViaHostsFile(array $domains): int
    {
        $hostsPath = $this->resolveHostsPath();

        if (! File::exists($hostsPath) || ! is_readable($hostsPath)) {
            $this->error("File hosts tidak ditemukan atau tidak dapat dibaca: {$hostsPath}");

            return self::FAILURE;
        }

        $original = (string) File::get($hostsPath);
        $stripped = $this->stripManagedBlock($original);
        $existingHosts = $this->extractMappedHosts($stripped);

        $missing = array_values(array_filter(
            $domains,
            fn (string $domain): bool => ! in_array($domain, $existingHosts, true)
        ));

        if ($missing === [] && ! str_contains($original, self::BLOCK_START)) {
            $this->info('Semua domain toko sudah terdaftar di file hosts.');

            return self::SUCCESS;
        }

        if (! is_writable($hostsPath)) {
            $this->error("Tidak punya izin menulis ke {$hostsPath}. Jalankan terminal sebagai Administrator, atau aktifkan Laravel Herd.");
            if ($missing !== []) {
                $this->line('Tambahkan baris berikut secara manual ke file hosts:');
                foreach ($missing as $domain) {
                    $this->line("127.0.0.1 {$domain}");
                }
            }

            return self::FAILURE;
        }

        $eol = str_contains($original, "\r\n") ? "\r\n" : "\n";
        $baseContent = rtrim($stripped);

        if ($missing === []) {
            File::put($hostsPath, $baseContent.$eol);
            $this->info('Blok host Tokoku dibersihkan karena semua domain sudah aktif.');

            return self::SUCCESS;
        }

        $lines = [self::BLOCK_START];
        foreach ($missing as $domain) {
            $lines[] = "127.0.0.1 {$domain}";
        }
        $lines[] = self::BLOCK_END;

        $updated = $baseContent.$eol.$eol.implode($eol, $lines).$eol;
        File::put($hostsPath, $updated);

        $this->info('Berhasil menyinkronkan '.count($missing)." domain ke {$hostsPath}.");

        return self::SUCCESS;
    }

    private function resolveHostsPath(): string
    {
        $custom = trim((string) $this->option('hosts-path'));
        if ($custom !== '') {
            return $custom;
        }

        if (PHP_OS_FAMILY === 'Windows') {
            $systemRoot = getenv('SystemRoot') ?: 'C:\\Windows';

            return rtrim($systemRoot, '\\/').'\\System32\\drivers\\etc\\hosts';
        }

        return '/etc/hosts';
    }

    private function stripManagedBlock(string $content): string
    {
        $pattern = '/\r?\n?'.preg_quote(self::BLOCK_START, '/').'.*?'.preg_quote(self::BLOCK_END, '/').'\r?\n?/s';

        return (string) preg_replace($pattern, "\n", $content);
    }

    /**
     * @return array<int, string>
     */
    private function extractMappedHosts(string $content): array
    {
        $mapped = [];
        $lines = preg_split('/\r?\n/', $content) ?: [];

        foreach ($lines as $line) {
            $clean = trim((string) preg_replace('/#.*$/', '', $line));
            if ($clean === '') {
                continue;
            }

            $parts = preg_split('/\s+/', $clean) ?: [];
            if (count($parts) < 2) {
                continue;
            }

            array_shift($parts);
            foreach ($parts as $host) {
                $mapped[] = strtolower($host);
            }
        }

        return array_values(array_unique($mapped));
    }
}
