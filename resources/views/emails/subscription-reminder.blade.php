<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>{{ $type === 'h0' ? 'Langganan berakhir hari ini' : 'Pengingat langganan' }}</title>
</head>
<body style="margin:0;padding:24px;background:#F7F8FA;font-family:Arial,Helvetica,sans-serif;color:#172033;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:10px;">
        <tr>
            <td style="padding:28px 28px 8px;">
                <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#9A3412;font-weight:700;">Tokoku</p>
                <h1 style="margin:0;font-size:22px;line-height:1.3;color:#172033;">
                    @if ($type === 'h0')
                        Langganan toko {{ $storeName }} berakhir hari ini
                    @else
                        Langganan toko {{ $storeName }} akan segera berakhir
                    @endif
                </h1>
            </td>
        </tr>
        <tr>
            <td style="padding:12px 28px 8px;font-size:15px;line-height:1.6;color:#475569;">
                <p style="margin:0 0 12px;">Halo {{ $ownerName }},</p>
                <p style="margin:0 0 12px;">
                    Masa aktif langganan paket Standar untuk toko <strong>{{ $storeName }}</strong>
                    berakhir pada <strong>{{ $endsAtLabel }}</strong>.
                </p>
                <p style="margin:0 0 12px;">
                    Perpanjang sebesar <strong>{{ $priceLabel }}</strong> untuk 30 hari berikutnya agar
                    etalase tokomu tetap bisa diakses pembeli.
                </p>
            </td>
        </tr>
        <tr>
            <td style="padding:8px 28px 28px;">
                <a href="{{ $billingUrl }}" style="display:inline-block;padding:12px 20px;background:#172033;color:#FFFFFF;text-decoration:none;border-radius:8px;font-weight:700;font-size:14px;">
                    Buka Halaman Langganan
                </a>
                <p style="margin:16px 0 0;font-size:12px;line-height:1.6;color:#64748B;">
                    Jika tombol tidak berfungsi, salin tautan berikut ke browser:<br>
                    {{ $billingUrl }}
                </p>
            </td>
        </tr>
    </table>
</body>
</html>
