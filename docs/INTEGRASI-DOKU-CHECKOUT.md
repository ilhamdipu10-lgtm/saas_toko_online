# Dokumentasi Integrasi DOKU Checkout (Billing Langganan)

> Panduan teknis, konfigurasi environment, alur webhook, dan pengujian integrasi **DOKU Checkout** untuk pembayaran langganan toko di platform Tokoku.

---

## 1. Ringkasan Arsitektur

Integrasi DOKU pada aplikasi ini menangani **pembayaran langganan paket Standar** milik tenant di domain sentral (bukan checkout belanja pelanggan di subdomain storefront).

Komponen utama yang terlibat:

| Komponen | Lokasi File | Peran |
| --- | --- | --- |
| Konfigurasi Billing & DOKU | [billing.php](file:///d:/laravel/saas-toko-online/config/billing.php) | Pengaturan paket Standar, masa trial, grace period, dan kredensial DOKU |
| Gateway Client & Signature | [DokuGateway.php](file:///d:/laravel/saas-toko-online/app/Services/DokuGateway.php) | Pembuatan sesi DOKU Checkout (`POST /checkout/v1/payment`), penandatanganan HMAC-SHA256, dan validasi webhook |
| Controller Billing Merchant | [BillingController.php](file:///d:/laravel/saas-toko-online/app/Http/Controllers/BillingController.php) | Menampilkan halaman tagihan toko dan menginisiasi redirect ke halaman bayar DOKU |
| Controller Webhook | [DokuWebhookController.php](file:///d:/laravel/saas-toko-online/app/Http/Controllers/Webhooks/DokuWebhookController.php) | Menerima HTTP notification asinkron dari DOKU secara idempoten |
| Service Langganan | [SubscriptionService.php](file:///d:/laravel/saas-toko-online/app/Services/SubscriptionService.php) | Mengunci baris `payments` & `subscriptions` (`lockForUpdate`), mencatat pelunasan, dan memperpanjang masa aktif |
| Model Pembayaran Sentral | [Payment.php](file:///d:/laravel/saas-toko-online/app/Models/Payment.php) | Model transaksi di koneksi database `central` (`pending`, `paid`, `failed`, `expired`) |
| Halaman UI Billing | [billing.tsx](file:///d:/laravel/saas-toko-online/resources/js/pages/store-admin/billing.tsx) | Antarmuka status langganan, tombol bayar, dan riwayat 20 transaksi terakhir |
| Rute Sentral & Pengecualian CSRF | [web.php](file:///d:/laravel/saas-toko-online/routes/web.php), [app.php](file:///d:/laravel/saas-toko-online/bootstrap/app.php) | Definisi rute billing & `POST /webhooks/doku` dengan pengecualian CSRF `webhooks/*` |
| Feature Test | [SubscriptionBillingTest.php](file:///d:/laravel/saas-toko-online/tests/Feature/Billing/SubscriptionBillingTest.php) | Pengujian otomatis alur checkout, validasi signature, idempotensi webhook, dan status transaksi |

---

## 2. Konfigurasi Environment (`.env`)

Tambahkan variabel berikut pada `.env` (referensi tersedia di [.env.example](file:///d:/laravel/saas-toko-online/.env.example)):

```env
DOKU_CLIENT_ID=
DOKU_SECRET_KEY=
DOKU_IS_PRODUCTION=false
```

### Penjelasan Variabel

- **`DOKU_CLIENT_ID`** dan **`DOKU_SECRET_KEY`**  
  Diambil dari DOKU Back Office pada menu **Integrations > API Keys**. Gunakan dashboard Sandbox saat `DOKU_IS_PRODUCTION=false`, dan dashboard Production saat go-live.
- **`DOKU_IS_PRODUCTION`**
  - `false` (default): mengarah ke endpoint sandbox `https://api-sandbox.doku.com`
  - `true`: mengarah ke endpoint produksi `https://api.doku.com`

### Pengaturan Paket Aktif ([config/billing.php](file:///d:/laravel/saas-toko-online/config/billing.php))

- **Kode / Nama Paket:** `standard` / `Standar`
- **Nominal:** `19900` (`IDR`)
- **Durasi Siklus:** `30` hari (`interval_days`)
- **Masa Trial:** `14` hari (`trial_days`)
- **Masa Tenggang:** `3` hari (`grace_days`)
- **Pengingat:** `3` hari sebelum berakhir (`reminder_days`)

> **Catatan:** Selama `DOKU_CLIENT_ID` atau `DOKU_SECRET_KEY` belum diisi, `DokuGateway::isConfigured()` mengembalikan `false` dan halaman billing menampilkan peringatan bahwa pembayaran online belum dikonfigurasi.

---

## 3. Rute & Middleware

Seluruh rute billing dan webhook hanya aktif pada host sentral yang cocok dengan constraint `centralHost` di [routes/web.php](file:///d:/laravel/saas-toko-online/routes/web.php) (`saas-toko-online.test`, `tokoku.com`, `localhost`, `127.0.0.1`):

| Method & Path | Nama Rute | Middleware | Fungsi |
| --- | --- | --- | --- |
| `GET /stores/{tenant}/billing` | `stores.billing.show` | `auth`, `verified`, `tenant.owner` | Halaman status langganan, pending invoice, dan 20 riwayat pembayaran terakhir |
| `POST /stores/{tenant}/billing/checkout` | `stores.billing.checkout` | `auth`, `verified`, `tenant.owner`, `throttle:10,1` | Membuat atau memakai ulang transaksi `pending` dan redirect ke URL DOKU Checkout |
| `POST /webhooks/doku` | `webhooks.doku` | `throttle:120,1` (bebas CSRF via `webhooks/*` di [bootstrap/app.php](file:///d:/laravel/saas-toko-online/bootstrap/app.php)) | Endpoint HTTP Notification dari server DOKU |

---

## 4. Alur Pembuatan Sesi Pembayaran (`Checkout`)

1. Pemilik toko membuka halaman billing dan menekan tombol pembayaran (`POST /stores/{tenant}/billing/checkout`).
2. `BillingController::checkout()` memastikan record `Subscription` toko ada (`SubscriptionService::ensureForTenant()`), lalu mengecek `DokuGateway::isConfigured()`.
3. Jika masih ada `Payment` berstatus `pending` dengan `redirect_url` terisi dan `expires_at > now()`, sistem langsung melakukan redirect ke URL yang sama melalui `Inertia::location()` untuk mencegah pembuatan invoice ganda.
4. Jika belum ada invoice aktif, sistem membuat baris `Payment` baru dengan `provider: 'doku'`, `order_id: 'SUB-' . strtoupper(Str::random(20))`, `status: 'pending'`, dan masa berlaku 24 jam (`now()->addDay()`).
5. `DokuGateway::createCheckoutPayment()` mengirim `POST /checkout/v1/payment` (timeout `15` detik) ke API DOKU dengan payload JSON:
   - `order`: `amount`, `invoice_number` (`$payment->order_id`), `currency` (`IDR`), `callback_url`, `callback_url_cancel`, `callback_url_result` (semuanya mengarah ke `stores.billing.show`), `auto_redirect: true`, dan `line_items` (`id: 'tokoku-standard-30'`, `name: 'Langganan Tokoku 30 hari'`, `quantity: 1`, `price`).
   - `payment.payment_due_date`: `1440` menit (24 jam).
   - `customer`: `name` (dibatasi 50 karakter, fallback `'Pemilik Toko'`) dan `email` pemilik toko.
   - `additional_info.override_notification_url`: `route('webhooks.doku')`.
6. Respons DOKU diverifikasi harus:
   - HTTP 2xx, array `message` memuat `'SUCCESS'`, `response.order.session_id` tidak kosong.
   - `response.payment.url` lolos `isAllowedRedirectUrl()`: skema wajib `https`, tanpa spasi/backslash/kredensial URL, serta host wajib `doku.com` atau subdomain `*.doku.com`.
7. Bila valid, `checkout_id` dan `redirect_url` disimpan ke tabel `payments`, lalu pengguna diarahkan ke halaman DOKU Checkout. Bila API gagal atau respons ditolak, status `Payment` ditandai `failed`.

---

## 5. Spesifikasi Signature HMAC-SHA256

Baik request keluar (`POST /checkout/v1/payment`) maupun verifikasi webhook masuk (`POST /webhooks/doku`) menggunakan skema penandatanganan DOKU Jokul yang sama pada `DokuGateway::signature()`:

1. **Header yang dikirim / diverifikasi:**
   - `Client-Id`: nilai `DOKU_CLIENT_ID`
   - `Request-Id`: UUID unik per request (`Str::uuid()`)
   - `Request-Timestamp`: waktu UTC format ISO-8601 (`Y-m-d\TH:i:s\Z`)
   - `Signature`: hasil `HMACSHA256=<base64>`
2. **Perhitungan `Digest` (dari raw JSON body persis apa adanya):**
   ```text
   Digest = base64_encode(hash('sha256', rawBody, true))
   ```
3. **Format `StringToSign` (dipisahkan newline `\n` tanpa trailing newline):**
   ```text
   Client-Id:{clientId}
   Request-Id:{requestId}
   Request-Timestamp:{timestamp}
   Request-Target:{requestTarget}
   Digest:{digest}
   ```
   Untuk checkout keluar, `Request-Target` adalah `/checkout/v1/payment`. Untuk webhook masuk, `Request-Target` adalah `/webhooks/doku` (`'/' . ltrim($request->path(), '/')`).
4. **Pembentukan `Signature`:**
   ```text
   Signature = "HMACSHA256=" . base64_encode(hash_hmac('sha256', StringToSign, secretKey, true))
   ```
   Pada verifikasi webhook, perbandingan dilakukan dengan `hash_equals()` untuk mencegah timing attack.

---

## 6. Penanganan Webhook (`POST /webhooks/doku`)

`DokuWebhookController` memvalidasi dan memproses notifikasi dengan urutan kontrol berikut:

1. **Verifikasi Header & Signature (`403` jika gagal):**  
   Mencocokkan `Client-Id` dengan `config('billing.doku.client_id')`, memastikan `Request-Id`, `Request-Timestamp`, `Signature`, dan raw body terisi, mendekode JSON sebagai associative array (bukan list/kosong), dan memverifikasi `Signature` memakai `DOKU_SECRET_KEY`.
2. **Validasi Invoice (`422` / `404`):**  
   Memastikan `order.invoice_number` valid, lalu mencari `Payment` dengan `provider = 'doku'` dan `order_id = invoice_number`.
3. **Validasi Nominal (`422` jika selisih):**  
   Memastikan `order.amount` numerik dan selisihnya terhadap `$payment->amount` tidak melebihi `0.01`.
4. **Transisi Status:**
   - **`transaction.status === 'SUCCESS'`**  
     Memanggil `SubscriptionService::markPaid($payment, $payload)` di dalam transaksi DB sentral dengan `lockForUpdate()`. Proses bersifat idempoten (jika status `Payment` sudah `paid`, tidak memperpanjang ulang). Bila baru lunas:
     - `Payment` diperbarui ke `paid` beserta `paid_at`, `provider_transaction_id`, `method`, dan `raw_payload`.
     - `Subscription` diperbarui ke `active`, mereset pengingat & `grace_ends_at`, dan menambah `ends_at` sebanyak `30` hari (`interval_days`). Jika sebelumnya berstatus `trialing` dan `trial_ends_at` masih di masa depan, perpanjangan dihitung mulai dari `trial_ends_at`; jika masih `active` (`ends_at` di masa depan), dihitung dari `ends_at`; jika sudah habis, dihitung dari waktu sekarang.
   - **`order.status === 'ORDER_EXPIRED'` atau `transaction.status === 'EXPIRED'`**  
     Memanggil `SubscriptionService::markUnsuccessful($payment, Payment::STATUS_EXPIRED, $payload)` hanya jika status saat ini masih `pending`.
   - **Status `FAILED`:**  
     Diabaikan sengaja karena pada halaman DOKU Checkout pelanggan masih dapat memilih atau mengulang metode pembayaran lain sebelum kedaluwarsa.
5. Mengembalikan HTTP `200` `{"status":"ok"}`.

---

## 7. Pengaturan Back Office & Pengujian Lokal

### Checklist Setup di DOKU Back Office

1. Buka **Integrations > API Keys** (Sandbox untuk dev, Production untuk live) untuk mengambil `DOKU_CLIENT_ID` dan `DOKU_SECRET_KEY`.
2. Daftarkan Notification URL publik HTTPS `{APP_URL}/webhooks/doku` pada pengaturan notifikasi Back Office.
   - URL **wajib HTTPS dan bisa diakses dari internet**.
   - **Penting:** Domain `ngrok` ditolak oleh DOKU. Untuk pengujian webhook dari mesin lokal, gunakan tunnel lain seperti `localhost.run` (dan pastikan host yang mengakses rute webhook sesuai kebutuhan environment Anda).
3. *(Opsional)* Atur **Expired Notification URL** di **Settings > Accept Payments > Checkout Appearance > Expired Settings** menuju endpoint webhook yang sama agar transaksi kedaluwarsa ikut memperbarui status `pending` menjadi `expired`.

### Pengujian Otomatis (Pest)

Suite pengujian billing memverifikasi pembuatan sesi checkout (termasuk mocking `Http::fake()`), reuse invoice pending, penolakan signature tidak valid, mismatch nominal, idempotensi webhook `SUCCESS`, perpanjangan dari sisa trial, dan status `EXPIRED`:

```bash
php artisan test --compact tests/Feature/Billing/SubscriptionBillingTest.php
```
