# Brief Fitur SaaS Toko Online Multi-Tenant

> Dokumen ini adalah brief produk + peta jalan pengembangan SaaS toko online
> multi-tenant "Tokoku": setiap user yang mendaftar mendapat subdomain sendiri
> (`{subdomain}.domainmu.com`) yang bisa dicustom, bisa berjualan langsung,
> dan berlangganan **Rp19.900/bulan** untuk paket standar. Target deployment:
> **cPanel shared hosting**. Autentikasi dilengkapi **login Google** dan
> perlindungan **reCAPTCHA**.

---

## 1. Ringkasan Produk

| Aspek | Keputusan |
| --- | --- |
| Jenis produk | SaaS (Software as a Service) toko online multi-tenant |
| Target pengguna | UMKM Indonesia yang ingin toko online sendiri tanpa ribet technical |
| Model | **1 toko = 1 tenant** = 1 subdomain custom = **1 database sendiri** (1 user bisa memiliki banyak toko, masing-masing tenant & database tersendiri) |
| Pola database | **Multi-database tenancy**: setiap tenant punya database MySQL sendiri (`tenant<uuid>`), terpisah dari database sentral — bukan satu database yang dipakai bersama |
| Harga (rencana) | **Rp19.900 / bulan** (paket standar tunggal di awal) |
| Fondasi multi-tenancy | Tenancy for Laravel (stancl/tenancy) — saat ini **v4 dev-master** (pin commit), identifikasi via domain/subdomain |
| Stack | Laravel 13, Inertia + React + TypeScript, Tailwind CSS, Fortify (auth), MySQL |
| Domain produksi (dipilih) | **tokoku.com** (tenant: `{subdomain}.tokoku.com`) — lokal dev: `saas-toko-online.test` |
| Deployment target | cPanel shared hosting (wildcard subdomain, cron, PHP selector) |

**Value proposition:** "Punya toko online dengan alamatmu sendiri dalam 5 menit —
tanpa urus hosting, tanpa coding. Rp19.900/bulan, beres."

---

## 2. Status Saat Ini vs Rencana

Aplikasi sudah melewati fondasi MVP (fase 1 di bawah). Brief ini membedakan
mana yang **sudah ada**, mana yang **baru dikerjakan**.

| Area | Sudah ada (saat ini) | Belum / rencana |
| --- | --- | --- |
| Multi-tenancy | stancl/tenancy v4 **multi-database**: 1 toko = 1 tenant = 1 database MySQL sendiri, subdomain per toko, route sentral vs tenant terpisah | Verifikasi kuota jumlah database di akun cPanel target membatasi jumlah tenant per akun (lihat §7) |
| Auth | Register/login email + verifikasi email + 2FA/passkey (Fortify) | **Login Google (OAuth)**, **reCAPTCHA** |
| Etalase tenant | Katalog, search, filter kategori, detail produk, keranjang, checkout COD/transfer manual, chat WhatsApp, tema warna | Upload foto produk (saat ini URL), SEO lanjutan |
| Dashboard pemilik | Ringkasan statistik, CRUD produk/kategori, pesanan (status Baru→Diproses→Selesai/Batal + restock otomatis), pengaturan toko | Laporan penjualan, export CSV |
| Landing & pricing | Landing SaaS + 3 kartu harga placeholder (0 / 49rb / 149rb) | **Satu paket standar Rp19.900/bln** + halaman pembayaran |
| Billing langganan | Belum ada (gratis) | **Subscription Rp19.900/bln: trial, payment gateway, masa tenggang, suspend toko** |
| Deployment | Herd lokal (`.test`) | **cPanel production** |

---

## 3. Persona & Cerita Pengguna

1. **Pemilik toko (utama)** — UMKM yang daftar lewat Google atau email,
   langsung dapat subdomain `tokoku.domainmu.com`, isi produk, bagikan link,
   pesanan masuk, bayar langganan tiap bulan agar toko tetap aktif.
2. **Pembeli (guest)** — membuka etalase tenant, belanja tanpa perlu akun,
   checkout dengan nama + nomor WA + alamat, bayar COD/transfer, konfirmasi via WA.
3. **Super admin platform (kamu)** — memantau user/tenant/langganan, memperpanjang
   masa aktif manual, menangani abuse (toko melanggar ketentuan).

---

## 4. Fitur Lengkap

### 4.1 Platform sentral (domain utama)

- [ ] Landing page: hero, fitur, cara kerja, toko demo (link hidup), FAQ
- [ ] Pricing: satu kartu **Standar Rp19.900/bulan** (daftar fitur jelas, tanpa kartu kredit untuk trial jika diterapkan)
- [ ] Register:
  - Registrasi email (nama, email, password sesuai `Password::defaults()`, verifikasi email)
  - **reCAPTCHA** pada form register
  - **Login dengan Google** (tombol *Continue with Google*)
- [ ] Login:
  - Email + password dengan throttle anti brute-force
  - **Login Google** — akun dibuat/di-link berdasarkan email Google yang terverifikasi
  - reCAPTCHA pada login (disarankan skor v3 / threshold, bukan checkbox yang mengganggu)
  - Lupa password (email reset harus melewati reCAPTCHA)
- [ ] Setelah login pertama kali → diarahkan ke onboarding buat toko

### 4.2 Pembuatan toko (onboarding)

- [ ] Form buat toko: nama toko, **subdomain custom** dengan cek ketersediaan real-time
  - Format: huruf kecil, angka, strip (`^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$`)
  - Reserved words dilarang: `www, api, app, admin, mail, dashboard, help, support, login, register, settings, static, assets` (+ daftar tambahan: `billing, payment, about, blog, demo` bila perlu)
  - Subdomain yang sudah dipakai toko lain ditolak dengan pesan jelas
- [ ] Paket langsung **Standar Rp19.900/bln** (fase awal satu paket; tier ditambahkan pasca-launch bila ada kebutuhan)
- [ ] Database tenant + migrasi dibuat otomatis; katalog contoh terisi agar etalase langsung bisa dilihat
- [ ] Satu user boleh punya beberapa toko (batas mengikuti paket; fase awal: 1 toko/paket standar — putuskan sebelum launch, lihat §6 Tahap 3)

### 4.3 Etalase tenant (subdomain toko)

- [ ] Halaman toko: nama, tagline, deskripsi, alamat, warna utama (branding penjual)
- [ ] Katalog: pencarian, filter kategori (chip), kartu produk (foto, badge promo, harga coret + % diskon, status stok)
- [ ] Halaman detail produk: deskripsi, pilihan jumlah, Tambah ke Keranjang / Beli Sekarang, tanya via WhatsApp
- [ ] Keranjang: ubah jumlah (stok diverifikasi ulang), hapus item, subtotal
- [ ] Checkout guest: nama penerima, nomor HP/WA, alamat lengkap, metode bayar (COD / transfer manual), catatan → pesanan tercatat + stok berkurang + nomor pesanan `INV-YYYYMMDD-XXXXXX`
- [ ] Halaman sukses pesanan + tombol konfirmasi WhatsApp ke nomor penjual
- [ ] Tombol WhatsApp melayang (jika penjual mengatur nomornya)
- [ ] Footer "Dibuat dengan Tokoku" + kontak toko
- [ ] Rencana lanjutan: upload foto produk (storage per tenant) menggantikan URL eksternal; meta SEO per toko (title/description/Open Graph)

### 4.4 Dashboard pemilik toko

- [ ] Ringkasan: produk aktif/total, total pesanan, pesanan baru, pendapatan (status Selesai), peringatan stok menipis, pesanan terbaru
- [ ] Produk: CRUD dengan kategori, harga + harga coret, stok, badge, foto, aktif/nonaktif; search + filter kategori/status + pagination
- [ ] Kategori: CRUD + urutan tampil
- [ ] Pesanan: daftar (filter status + pencarian kode/nama/HP), detail item, ubah status
  - `baru → diproses → selesai`; `batal` mengembalikan stok, mengaktifkan lagi dari batal mengurangi stok
- [ ] Pengaturan toko: nama, tagline, deskripsi, WhatsApp, alamat, warna utama
- [ ] Status langganan terlihat jelas: masa trial/aktif sampai kapan, tombol Perpanjang/Bayar
- [ ] Rencana lanjutan: statistik penjualan grafik, export pesanan CSV, notifikasi pesanan baru

### 4.5 Langganan & pembayaran (platform, bukan pesanan pelanggan)

- [ ] Satu paket **Standar Rp19.900/bulan** untuk satu toko
- [ ] Masa trial (disarankan 14 hari tanpa kartu kredit) → setelah itu wajib bayar agar toko tetap publik
- [ ] Payment gateway Indonesia (pilih salah satu saat eksekusi — Midtrans atau Xendit): QRIS, virtual account bank, e-wallet
- [ ] Webhook pembayaran terverifikasi (signature) + idempotent (tidak dobel perpanjangan)
- [ ] State machine langganan: `trial → active → past_due (grace 3 hari) → suspended → cancelled`
  - Tenant suspended: etalase menampilkan halaman "langganan tidak aktif" (bukan error), dashboard pemilik tetap bisa login untuk memperpanjang
- [ ] Pengingat email H-3 dan H-0 sebelum masa aktif habis
- [ ] Riwayat pembayaran yang bisa dilihat user
- [ ] Super admin bisa memperpanjang/mengaktifkan manual (early adopters, kompensasi)

### 4.6 Admin platform (super admin)

- [ ] Daftar user & toko, status langganan tiap toko
- [ ] Extend/suspend langganan manual, suspend toko yang melanggar
- [ ] Monitoring sederhana: total user, toko aktif, MRR kasar (toko aktif × Rp19.900)

---

## 5. Model Data (ringkasan)

Pemetaan datanya begini — **1 toko = 1 tenant = 1 database**:

| Level | Database | Contoh nama | Isi |
| --- | --- | --- | --- |
| Sentral | 1 database bersama | `saas_toko_online` | `users`, `tenants`, `domains`, `subscriptions`, `payments` |
| Tenant (per toko) | 1 database terpisah per tenant | `tenant<uuid>` | `store_settings`, `categories`, `products`, `orders`, `order_items` |

Jadi "multi-database" di sini berarti **banyak database, satu per tenant** —
bukan satu database yang dipakai bersama-sama dengan kolom `tenant_id`.

**Database sentral**

| Tabel | Isi |
| --- | --- |
| `users` | Akun pemilik (Fortify: password, email terverifikasi, 2FA/passkey) + identitas Google (`google_id` nullable, rencana) |
| `tenants` (stancl) | `id` (UUID), `owner_id`, `name`, `plan`, `description`, `data` JSON virtual |
| `domains` (stancl) | `domain` = `{subdomain}.{domainmu}`, `tenant_id` |
| `subscriptions` (rencana) | `tenant_id`, status, `starts_at`, `ends_at` (masa aktif), `payment_gateway_ref` |
| `payments` (rencana) | `subscription_id`, nominal, metode, status, referensi gateway, `paid_at` |

**Database per tenant** (satu database MySQL tersendiri untuk setiap tenant — lihat §7)

| Tabel | Isi |
| --- | --- |
| `store_settings` | Nama toko, tagline, deskripsi, WhatsApp, alamat, warna utama |
| `categories` | Nama, slug, deskripsi, urutan |
| `products` | Nama, slug, kategori, harga, harga coret, stok, foto, badge, aktif |
| `orders` | Kode INV, data pelanggan, metode bayar, total, status |
| `order_items` | Snapshot produk, harga, qty, subtotal |

---

## 6. Tahapan Pengembangan Step-by-Step

### Tahap 0 — Verifikasi prasyarat cPanel untuk multi-database per tenant (gate sebelum go-live)

Pola database sudah dikunci: **multi-database — 1 tenant = 1 database**.
Yang diverifikasi di tahap ini adalah apakah hosting cPanel target sanggup
menopangnya (detail §7). Spike lokalnya sudah selesai — lihat
`docs/FASE-0-VERIFIKASI-CPANEL.md` (PHP 8.5/extensi lolos, 9 database tenant
terverifikasi, pola queue-via-cron jalan); item di bawah yang tersisa adalah
konfirmasi di akun cPanel asli:

- [x] Spike verifikasi lokal: PHP, ekstensi, MySQL multi-database per tenant, queue via cron — laporan di `docs/FASE-0-VERIFIKASI-CPANEL.md`

- [ ] Inventarisasi batasan hosting target: versi PHP yang tersedia di PHP Selector (Tenancy v4 butuh **PHP ≥ 8.4**), **kuota jumlah database MySQL per akun cPanel**, batas disk/inode, ketersediaan cron & terminal/SSH, dukungan wildcard subdomain + SSL-nya
- [ ] Hitung kapasitas: `maks tenant per akun = kuota database − 1 (sentral)`; tentukan jumlah tenant fase awal dan jalur scaling saat mendekati kuota (mis. migrasi ke VPS/WHM) — detail §7
- [x] Tentukan domain produksi: **`tokoku.com`** (subdomain tenant `{subdomain}.tokoku.com`); DNS direkomendasikan di belakang Cloudflare untuk wildcard SSL (lihat §7) — eksekusi DNS saat Fase 4
- [ ] Kriteria selesai: angka kapasitas tenant per akun tertulis + spike kecil membuktikan pola multi-database jalan di atas cPanel staging

### Tahap 1 — Fondasi SaaS & toko (SEBAGIAN BESAR SUDAH JADI)

- [x] Instalasi Tenancy for Laravel v4 multi-domain multi-database, identifikasi via domain
- [x] Database sentral + database per tenant terpisah, migrasi otomatis saat toko dibuat
- [x] Landing page sentral + halaman harga (placeholder — diganti Tahap 3)
- [x] Auth email (register/login/verifikasi/2FA/passkey) via Fortify
- [x] Buat toko dengan subdomain custom (validasi format, reserved words, anti-duplikat) + katalog contoh
- [x] Etalase tenant: katalog, pencarian, filter kategori, detail produk
- [x] Keranjang + checkout guest (COD/transfer) + halaman sukses + stok berkurang
- [x] Dashboard pemilik: ringkasan, CRUD produk & kategori, pesanan + status, pengaturan toko
- [x] Security hardening dasar: route sentral per-domain, `tenant.owner` middleware, `ScopeSessions`, validasi server-side

### Tahap 2 — Login Google & reCAPTCHA

- [ ] Instal `laravel/socialite`; buat proyek **Google OAuth** (console.cloud.google.com) dengan redirect URI di domain sentral: `https://domainmu.com/auth/google/callback`
- [ ] Tombol "Continue with Google" di halaman login & register; alur: callback → ambil profil terverifikasi → login bila email sudah terdaftar (link akun), atau buat akun baru → onboarding buat toko
- [ ] Tambah kolom `google_id` (nullable, unique) pada `users`; pastikan tidak ada duplikasi email antar metode login
- [ ] **reCAPTCHA**: daftar kunci di Google reCAPTCHA admin (domain sentral); pasang validasi server-side pada register, login, dan lupa password (tidak pada checkout pelanggan demi konversi)
  - Pilih v2 Checkbox untuk kepastian di shared hosting, atau v3 Skor dengan threshold konservatif (score < 0.3 ditolak + throttle login tetap aktif sebagai lapis kedua)
  - Kunci di `.env` (`RECAPTCHA_SITE_KEY` / `RECAPTCHA_SECRET_KEY`), tambah toggle `RECAPTCHA_ENABLED` agar dev lokal tidak terblokir
- [ ] Test: akun Google baru, login Google untuk email yang sudah ada, register tanpa reCAPTCHA valid ditolak, login brute-force ter-throttle
- Kriteria selesai: user bisa mendaftar penuh hanya dengan Google; serangan bot form dasar tertahan reCAPTCHA

### Tahap 3 — Langganan Rp19.900/bln & payment gateway

- [ ] Ganti 3 kartu harga placeholder di landing menjadi satu paket **Standar Rp19.900/bulan**
- [ ] Skema `subscriptions` + `payments`; state machine `trial/active/past_due/suspended/cancelled`
- [ ] Trial 14 hari saat toko dibuat (ditampilkan countdown di dashboard pemilik + banner)
- [ ] Integrasi payment gateway (Midtrans/Xendit): buat transaksi QRIS/VA/e-wallet, halaman pembayaran, **webhook terverifikasi signature + idempotent**
- [ ] Logika perpanjangan: pembayaran sukses menggeser `ends_at` +30 hari dari masa aktif terakhir (bukan dari tanggal bayar)
- [ ] Sapuan cron harian: trial habis → `past_due`; lewat grace 3 hari → `suspended`
  - Tenant suspended: etalase publik menampilkan halaman langganan tidak aktif; subdomain tetap terdaftar; dashboard pemilik tetap bisa diakses untuk membayar
- [ ] Email pengingat H-3 & H-0 (reset password & verifikasi email memakai pengirim yang sama — lihat catatan SMTP §7)
- [ ] Panel super admin minimal: perpanjang/suspend manual per toko
- [ ] Test: webhook dobel tidak dobel-perpanjang, pembayaran di masa grace mengaktifkan lagi, toko suspended tidak bisa diakses publik
- Kriteria selesai: toko trial bisa berubah jadi berbayar penuh tanpa campur tangan manual

### Tahap 4 — Deployment cPanel production

- [ ] Setup domain utama **tokoku.com** + **wildcard subdomain** `*.tokoku.com` menunjuk ke docroot aplikasi yang sama
- [ ] SSL wildcard terpasang & terverifikasi untuk subdomain tenant (lihat opsi §7)
- [ ] PHP 8.4+ dipilih di PHP Selector; `composer install --no-dev` di server; batas memory/upload disesuaikan (pelajari limit paket hosting)
- [ ] Cron cPanel: `schedule:run` tiap menit; `queue:work --stop-when-empty` tiap menit untuk job antrean (mis. email, kedaluwarsa sesi)
- [x] SMTP pengembangan: Mailtrap sandbox (`sandbox.smtp.mailtrap.io:2525`) sudah dikonfigurasi di `.env`/`.env.example` (isi kredensial Mailtrap).
- [ ] Ganti ke SMTP transaksional produksi (Resend/Mailgun/SMTP hosting) sebelum go-live � jangan pakai mail server lokal cPanel untuk verifikasi & pengingat billing
- [ ] Backup terjadwal: dump database sentral + seluruh database tenant + storage; uji restore sekali
- [ ] Checklist go-live: `APP_DEBUG=false`, `config:cache`/`route:cache`, kunci sesi aman (`SESSION_SECURE_COOKIE=true` di HTTPS), judul/deskripsi produksi benar
- Kriteria selesai: toko sungguhan bisa dibuat dari domain produksi, diakses via HTTPS subdomain, dan email verifikasi terkirim

### Tahap 5 — Polish pasca-launch (opsional, urutkan sesuai kebutuhan user pertama)

- [ ] Upload foto produk (disk per-tenant) menggantikan URL eksternal
- [ ] Custom domain per toko (butuh verifikasi DNS + sertifikat — kompleks di cPanel, nilai belakangan)
- [ ] SEO: meta dinamis per toko/produk, sitemap per tenant
- [ ] Laporan dashboard: grafik penjualan, produk terlaris, export CSV
- [ ] Tier harga tambahan (mis. Pro) hanya bila kuota fitur standar benar-benar menghambat pertumbuhan

---

## 7. Analisis Deployment cPanel (keputusan penting)

cPanel shared hosting bukan sekadar "upload Laravel" — ada tiga batasan
yang langsung memengaruhi arsitektur multi-tenant:

1. **Kuota jumlah database MySQL per akun cPanel (batasan utama model ini).**
   Keputusan yang dikunci: **multi-database — 1 tenant = 1 database sendiri**
   (database sentral terpisah untuk user/tenant/domain/langganan). Isolasi
   fisik per database adalah alasan utamanya: data satu toko tidak mungkin
   tercampur atau terbaca toko lain di level query mana pun, dan backup/
   restore bisa per tenant. Konsekuensinya, jumlah tenant per akun cPanel
   dibatasi kuota database paket hosting:

   `maks tenant per akun ≈ kuota jumlah database − 1 (sentral)`

   Pada paket shared hosting yang kuotanya hanya belasan–puluhan database,
   kapasitas awalnya kecil — cukup untuk fase awal (tenant masih sedikit),
   tetapi wajib sudah ada jalur scaling sebelum kuota habis:
   - **Fase awal (satu akun cPanel):** pantau jumlah database terpakai;
     pendaftaran toko baru ditolak sopan (atau masuk waitlist) sebelum kuota
     benar-benar habis — jangan sampai `CREATE DATABASE` gagal di tengah
     onboarding.
   - **Scaling keluar (sebelum kuota habis):** migrasi ke VPS/WHM dengan
     dump & restore database sentral + semua database tenant — nama database
     per tenant tetap sama sehingga tidak ada perubahan kode.
   - Alternatif single-database (semua tenant berbagi satu database dengan
     `tenant_id` + scoping) **ditolak untuk sekarang** karena isolasinya
     hanya ditegakkan aplikasi; pertimbangkan lagi hanya bila kuota hosting
     terbukti menjadi penghalang sebelum launch.
   Verifikasi angka kuota di Tahap 0 menentukan apakah satu akun cPanel
   cukup untuk fase awal atau harus langsung ke VPS/WHM.

2. **Wildcard subdomain & SSL.** Buat subdomain `*` di cPanel yang menunjuk
   docroot yang sama dengan domain utama agar semua subdomain tenant dilayani
   aplikasi yang sama. Sertifikat wildcard di shared hosting sering tidak
   otomatis (AutoSSL kadang mendukung via challenge DNS). Jalan paling andal:
   DNS domain di belakang **Cloudflare** (wildcard SSL satu level ter-cover
   Universal SSL) sambil origin tetap di cPanel.

3. **Runtime bersama.** Tidak ada daemon persisten: queue & scheduler harus
   dipicu cron cPanel (`schedule:run` + `queue:work --stop-when-empty` tiap
   menit). Perhatikan juga limit `memory_limit`/`max_execution_time` PHP
   shared hosting saat migrasi tenant massal, dan kuota disk/inode untuk
   storage per tenant.

Prasyarat versi: Tenancy v4 mensyaratkan **PHP 8.4+** — pastikan paket
hosting menyediakan PHP 8.4/8.5 di PHP Selector; bila hanya sampai 8.3,
pilihannya adalah upgrade paket hosting atau bertahan di Tenancy v3.

---

## 8. Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Kuota database cPanel habis (1 tenant = 1 database) | Tidak bisa menambah toko baru | Hitung kapasitas di Tahap 0, pantau jumlah database terpakai, migrasi ke VPS/WHM sebelum kuota habis (nama database tenant tetap sama, tanpa ubah kode) |
| SSL wildcard tidak terpasang | Subdomain tenant tidak HTTPS / warning browser | Cloudflare di depan domain, atau sertifikat wildcard manual |
| Spam registrasi slot subdomain | Subdomain bagus habis, beban DB | reCAPTCHA + verifikasi email + throttle + reserved words |
| Email verifikasi/tagihan masuk spam | User tidak bisa aktivasi, churn billing | SMTP transaksional eksternal + domain terverifikasi SPF/DKIM |
| Webhook pembayaran dobel/terlewat | Masa aktif salah | Verifikasi signature + idempotency key + rekonsiliasi harian via cron |
| Kebocoran lintas tenant | Data toko lain terbaca | Scoping per tenant di semua query admin/etalase + test lintas-tenant di CI |
| Harga Rp19.900 terlalu tipis vs biaya gateway/hosting | Margin negatif | Hitung fee gateway per transaksi (QRIS/VA termurah) ke harga; naikkan hanya bila data mendukung |

---

## 9. Kriteria MVP Launch

- [ ] User bisa daftar via email/Google (dengan reCAPTCHA) dan langsung punya toko di subdomain custom
- [ ] Pelanggan bisa belanja dan checkout dari etalase tenant di HTTPS
- [ ] Pemilik toko bisa mengelola produk, pesanan, dan pengaturan dari dashboard
- [ ] Trial → bayar Rp19.900 via payment gateway → toko aktif; tidak bayar → toko tersuspend sopan setelah grace
- [ ] Semuanya berjalan di cPanel produksi dengan backup terjadwal yang sudah diuji restore-nya
- [ ] Jumlah database tenant terpakai terverifikasi masih dalam kuota akun cPanel, ada pemantauan sebelum kuota habis

---

## 10. Catatan Istilah

- **Tenant** = satu toko milik satu user (pengguna platform).
- **Sentral** = domain utama platform (landing, auth, dashboard pemilik, billing).
- **Etalase** = sisi publik toko di subdomain tenant.
- **Suspended** ≠ terhapus: data aman, etalase nonaktif, bisa diaktifkan lagi dengan membayar.
