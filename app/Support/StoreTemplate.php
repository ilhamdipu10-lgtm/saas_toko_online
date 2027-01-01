<?php

namespace App\Support;

class StoreTemplate
{
    public const DEFAULT = 'marketplace';

    /**
     * @return array<int, array{
     *     key: string,
     *     name: string,
     *     badge: string,
     *     fit: string,
     *     description: string,
     *     highlights: array<int, string>,
     *     recommended_color: string
     * }>
     */
    public static function all(): array
    {
        return [
            [
                'key' => 'marketplace',
                'name' => 'Marketplace Modern',
                'badge' => 'Banyak SKU & Promo',
                'fit' => 'Elektronik, grosir, minimarket, toko serba ada',
                'description' => 'Etalase lengkap bergaya marketplace dengan banner promo, flash sale berpenghitung mundur, kategori bergambar, dan grid produk padat.',
                'highlights' => [
                    'Carousel promo & banner samping',
                    'Blok Flash Sale + hitungan mundur',
                    'Grid produk 6 kolom + filter promo',
                ],
                'recommended_color' => '#0077FF',
            ],
            [
                'key' => 'minimalist',
                'name' => 'Boutique Minimalis',
                'badge' => 'Fesyen & Kurasi',
                'fit' => 'Brand fesyen, skincare, kerajinan, produk kurasi',
                'description' => 'Tampilan editorial yang lega dan bersih, menonjolkan foto produk, tipografi rapi, serta filter kategori horizontal tanpa distraksi.',
                'highlights' => [
                    'Hero editorial bersih dengan tagline toko',
                    'Kartu galeri lega dengan fokus foto',
                    'Header & footer ringkas bebas clutter',
                ],
                'recommended_color' => '#18181B',
            ],
            [
                'key' => 'catalog',
                'name' => 'Katalog Cepat & Kuliner',
                'badge' => 'Kuliner & Harian',
                'fit' => 'Kedai kopi, kuliner, katering, sembako & ritel harian',
                'description' => 'Daftar menu dan katalog cepat pesan dengan navigasi kategori praktis, harga jelas, dan tombol tambah keranjang instan.',
                'highlights' => [
                    'Kartu identitas toko & tombol WhatsApp cepat',
                    'Daftar menu horizontal nyaman di HP',
                    'Order berulang cepat dengan 1 ketukan',
                ],
                'recommended_color' => '#B45309',
            ],
            [
                'key' => 'sepatu',
                'name' => 'Brand Sepatu & Fesyen',
                'badge' => 'D2C Brand Showcase',
                'fit' => 'Brand sepatu, sandal, tas, fesyen & produk unggulan',
                'description' => 'Etalase brand D2C dengan banner hero penuh warna, blok Mega Sale, kartu produk berspesifikasi ringkas, koleksi seri, serta ulasan pembeli.',
                'highlights' => [
                    'Hero brand full-width + highlight produk terlaris',
                    'Kartu produk berspesifikasi & badge hemat nominal',
                    'Bagian seri koleksi, testimoni bintang, & footer hangat',
                ],
                'recommended_color' => '#054D34',
            ],
            [
                'key' => 'mizanstore',
                'name' => 'Toko Buku & Koleksi Kurasi',
                'badge' => 'Etalase Berbasis Rak',
                'fit' => 'Toko buku, penerbit, alat tulis, mainan edukatif & hobi',
                'description' => 'Etalase beraksen merah koral dengan banner pre-order, 4 kartu promo mini, serta rak kategori bertema dengan poster pembuka.',
                'highlights' => [
                    'Banner promo utama + 4 tile promo ringkas di bawahnya',
                    'Rak kategori dengan poster tematik di sisi kiri',
                    'Kartu produk potret rapi + footer koral lengkap',
                ],
                'recommended_color' => '#F04938',
            ],
        ];
    }

    /**
     * @return array<int, string>
     */
    public static function keys(): array
    {
        return array_column(self::all(), 'key');
    }

    public static function isValid(?string $key): bool
    {
        return is_string($key) && in_array($key, self::keys(), true);
    }

    public static function normalize(?string $key): string
    {
        return self::isValid($key) ? $key : self::DEFAULT;
    }

    /**
     * @return array{
     *     key: string,
     *     name: string,
     *     badge: string,
     *     fit: string,
     *     description: string,
     *     highlights: array<int, string>,
     *     recommended_color: string
     * }
     */
    public static function find(?string $key): array
    {
        $normalized = self::normalize($key);

        foreach (self::all() as $template) {
            if ($template['key'] === $normalized) {
                return $template;
            }
        }

        return self::all()[0];
    }
}
