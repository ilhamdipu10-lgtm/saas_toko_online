# Fase 0 — Laporan Verifikasi Prasyarat cPanel

> Pendamping `docs/BRIEF-FITUR-SAAS-TOKO-ONLINE.md` §6 Tahap 0.
> Keputusan yang dikunci: **multi-database — 1 toko = 1 tenant = 1 database**.
> Fase ini memverifikasi apakah pola itu bisa jalan di cPanel target, sebelum
> fitur berikutnya dibangun.

Tanggal verifikasi lokal: 20 Desember 2026 · Environment: Laravel Herd (proxy cPanel)

**Keputusan nama domain (pengembangan/produksi):** `tokoku.com` (subdomain tenant menjadi `{subdomain}.tokoku.com`). Domain lokal pengembangan tetap `saas-toko-online.test` (Herd).  
**SMTP (saat ini):** Mailtrap sandbox (`sandbox.smtp.mailtrap.io:2525`, mailer `smtp`) untuk pengembangan; ganti ke SMTP produksi saat go-live.

---

## 1. Hasil spike lokal (terverifikasi ✅)

Spike dijalankan di environment pengembangan saat ini. Item yang bertanda
**cPanel** tidak bisa dibuktikan lokal — harus dikonfirmasi di akun hosting asli.

| # | Item | Hasil lokal | Bukti / catatan |
| --- | --- | --- | --- |
| 1 | Versi PHP ≥ 8.4 (syarat Tenancy v4) | ✅ 8.5.13 | `php -v`; `vendor/stancl/tenancy/composer.json` mensyaratkan `"php": "^8.4"` |
| 2 | Ekstensi PHP yang dibutuhkan Laravel 13 + Tenancy v4 | ✅ semua `success` | `composer check-platform-reqs`: mbstring, openssl, pdo, tokenizer, xml, ctype, json, fileinfo, dll. — di cPanel pastikan ekstensi setara aktif di PHP Selector |
| 3 | Versi framework | ✅ Laravel 13.48.0, Tenancy dev-master pin `0b3ab81`, jobpipeline 2.0.0-rc7 | `composer.lock` |
| 4 | MySQL multi-database per tenant | ✅ 9 database tenant + 1 sentral terbuat & termigrasi otomatis oleh event package | Nama `tenant<uuid>`; server lokal MariaDB 13.1.2 (manager `mariadb`/`mysql` stancl keduanya terdaftar di config) |
| 5 | Ukuran database | ✅ sentral 2,20 MB; per tenant ±0,20 MB (data contoh) | Disk bukan pengikat di fase awal; pertumbuhan nyata datang dari `orders` dan foto produk (Fase 5) |
| 6 | Wildcard subdomain → satu docroot | ✅ terbukti lokal | `demo.`/`kopisenja.` dilayani dari folder proyek yang sama persis pola yang direplikasi wildcard cPanel |
| 7 | Queue jalan tanpa daemon (pola cron cPanel) | ✅ | `QUEUE_CONNECTION=database php artisan queue:work --stop-when-empty` → `Worker STOPPED Queue empty`, exit 0 |
| 8 | Scheduler | ✅ perintah tersedia | `php artisan schedule:list` jalan; **belum ada task terdefinisi** — task (sapu langganan kedaluwarsa, pengingat) dibuat di Fase 3, dipicu cron `schedule:run` tiap menit di cPanel |
| 9 | Pembuatan tenant end-to-end | ✅ | Buat toko via UI → database tenant terbuat, termigrasi, terkatalog; test suite 47/47 lulus |

## 2. Kapasitas tenant per akun cPanel (worksheet)

Rumusnya sederhana karena 1 tenant = 1 database:

```
maks tenant per akun ≈ kuota jumlah database MySQL − 1 (sentral)
```

| Kuota database paket hosting | Maks tenant (sisa untuk sentral 1) |
| --- | --- |
| 10 | 9 |
| 25 | 24 |
| 50 | 49 |
| 100 | 99 |
| Tidak dibatasi | dibatasi disk/CPU (VPS territory) |

Kondisi saat ini di environment lokal: **9 database tenant + 1 sentral**
(7 tenant lama + demo + kopi). Sebelum kuota habis, wajib ada pemantauan:
berhenti menerima pendaftaran toko baru (waitlist) paling lambat di **80%**
kuota terpakai, lalu migrasi ke VPS/WHM (dump & restore semua database —
nama database per tenant tetap sama, tanpa perubahan kode).

**Isi sebelum go-live (dari panel hosting asli):**

- [ ] Kuota jumlah database MySQL akun cPanel: ______ database
- [ ] Versi tertinggi di PHP Selector: ______ (wajib ≥ 8.4 untuk Tenancy v4)
- [ ] Versi MySQL/MariaDB server: ______ (uji satu tenant di staging)
- [ ] Kuota disk & inode: ______ GB / ______ file
- [ ] `memory_limit` & `upload_max_filesize` default PHP: ______ / ______

## 3. Item wajib yang hanya bisa dikonfirmasi di akun cPanel asli ⚠️

- [ ] **PHP Selector menawarkan 8.4+.** Jika hosting hanya sampai 8.3, pilihannya: upgrade paket/hosting, atau bertahan di Tenancy v3 — tidak bisa keduanya.
- [ ] **Wildcard subdomain bisa dibuat** (`*.domainmu`) dengan docroot yang sama dengan domain utama, dan `.htaccess` aplikasi berfungsi di sana (`mod_rewrite` aktif).
- [ ] **SSL untuk subdomain tenant**: cek apakah AutoSSL di hosting mendukung wildcard; bila tidak, rencananya DNS domain di belakang **Cloudflare** (wildcard SSL satu level di paket gratis menutup semua `*.domainmu`), origin tetap di cPanel.
- [ ] **Cron bergranularitas menit** tersedia (dibutuhkan `schedule:run` + `queue:work --stop-when-empty`); sebagian shared hosting membatasi frekuensi cron — bila terbatas harian, konsekuensinya antrean email hanya terkirim berkala (mempertimbangkan driver queue lain).
- [ ] **Akses terminal/SSH atau Git deployment** tersedia untuk `composer install` + `migrate` saat deploy; tanpa keduanya deploy harus via upload zip manual (tetap bisa, lebih merepotkan).
- [ ] Batas eksekusi PHP (`max_execution_time`, `max_input_vars`) cukup untuk `tenants:migrate` massal; bila tidak, migrasikan tenant per batch kecil.

## 4. Keputusan domain & DNS

Domain produksi yang dipakai: **`tokoku.com`** (subdomain tenant: `{subdomain}.tokoku.com`).

Rekomendasi implementasi DNS (Fase 4 / go-live):

1. Buat zona di Cloudflare → arahkan nameserver `tokoku.com` ke sana.
2. Record `A` untuk `@` dan `*` (wildcard satu level menutup semua subdomain tenant) ke IP cPanel, proxy **ON** (orange cloud) agar SSL wildcard Cloudflare aktif.
3. Di cPanel buat domain utama `tokoku.com` + wildcard subdomain `*.tokoku.com` dengan docroot yang sama; SSL origin mode **Full (strict)**.
4. Set `APP_URL=https://tokoku.com` dan `TENANCY_DOMAIN_SUFFIX=tokoku.com` di environment produksi; lokal tetap `saas-toko-online.test`.
5. Verifikasi per-tahap saat go-live (Fase 4).

## 5. Gate Fase 0 (Go / No-Go)

| Kriteria | Status |
| --- | --- |
| Spike PHP/extensi/MySQL multi-database/queue-cron lolos lokal | ✅ selesai (bagian 1) |
| Domain produksi dipilih | ✅ `tokoku.com` (lokal tetap `saas-toko-online.test`) |
| SMTP pengembangan dipilih | ✅ Mailtrap sandbox (`sandbox.smtp.mailtrap.io:2525`) |
| Angka kuota database hosting asli diketahui & kapasitas tenant dihitung | ⏳ menunggu data akun cPanel (bagian 2) |
| PHP Selector ≥ 8.4 tersedia di hosting target | ⏳ menunggu konfirmasi hosting |
| Wildcard subdomain + cara SSL wildcard diputuskan (AutoSSL vs Cloudflare) | ⏳ konfirmasi saat setup DNS `tokoku.com` (rekomendasi: Cloudflare) |

Fase 0 dinyatakan selesai begitu tiga item ⏳ terisi dari akun hosting asli;
selain itu tidak ada pekerjaan kode yang terblokir — Fase 1 (fondasi) dan
Fase 2 (login Google + reCAPTCHA) sudah dikerjakan paralel.

Fase 0 dinyatakan selesai begitu tiga item ⏳ terisi dari akun hosting asli;
selain itu tidak ada pekerjaan kode yang terblokir — Fase 1 (fondasi) dan
persiapan Fase 2 (login Google + reCAPTCHA) bisa jalan paralel karena tidak
bergantung pada cPanel.
