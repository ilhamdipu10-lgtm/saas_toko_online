<?php

namespace App\Services;

use App\Models\Tenant;
use App\Models\Tenant\Category;
use App\Models\Tenant\Product;
use App\Models\Tenant\StoreSetting;
use Illuminate\Support\Str;

/**
 * Seeds a freshly migrated tenant database with store settings and a
 * starter catalog. Variants: "berkah" (demo sembako), "kopi" (demo kedai
 * kopi) and "starter" (generic catalog for newly created stores).
 */
class TenantStoreSeeder
{
    public function seed(Tenant $tenant, string $variant = 'starter'): void
    {
        $tenant->run(function () use ($tenant, $variant): void {
            [$settings, $categories] = match ($variant) {
                'berkah' => $this->berkahDataset(),
                'kopi' => $this->kopiDataset(),
                default => $this->starterDataset($tenant),
            };

            StoreSetting::create($settings);

            foreach ($categories as $categoryData) {
                $products = $categoryData['products'];
                unset($categoryData['products']);

                $category = Category::create($categoryData);

                foreach ($products as $productData) {
                    Product::create([
                        ...$productData,
                        'category_id' => $category->id,
                        'slug' => Str::slug($productData['name']),
                        'is_active' => true,
                    ]);
                }
            }
        });
    }

    /**
     * @return array{0: array<string, mixed>, 1: array<int, array<string, mixed>>}
     */
    private function berkahDataset(): array
    {
        return [
            [
                'store_name' => 'Toko Berkah Nusantara',
                'tagline' => 'Sembako segar, harga bersahabat untuk keluarga',
                'description' => 'Toko kelontong modern yang menyediakan sembako, minuman, dan camilan berkualitas dengan harga grosir. Belanja mudah lewat WhatsApp, diantar hari yang sama untuk area Bandung.',
                'whatsapp' => '6281234567890',
                'address' => 'Jl. Merdeka No. 12, Bandung, Jawa Barat',
                'primary_color' => '#15803D',
            ],
            [
                [
                    'name' => 'Sembako',
                    'slug' => 'sembako',
                    'description' => 'Kebutuhan pokok sehari-hari',
                    'sort_order' => 1,
                    'products' => [
                        ['name' => 'Beras Premium Cap Melati 5kg', 'description' => 'Beras premium pulen dari petani lokal, cocok untuk nasi sehari-hari yang wangi dan tidak mudah basi.', 'price' => 68500, 'compare_at_price' => 82000, 'stock' => 48, 'badge' => 'Terlaris', 'image_url' => 'https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=800&auto=format&fit=crop'],
                        ['name' => 'Minyak Goreng Kelapa Sawit 2L', 'description' => 'Minyak goreng jernih untuk menggoreng dan menumis. Kemasan pouch 2 liter, hemat dan praktis.', 'price' => 42500, 'compare_at_price' => 48000, 'stock' => 36, 'badge' => null, 'image_url' => 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?q=80&w=800&auto=format&fit=crop'],
                        ['name' => 'Semangka Merah Segar 1kg', 'description' => 'Semangka merah manis dan berair, dipetik segar dari petani lokal setiap pagi. Cocok untuk jus dan buah potong.', 'price' => 14500, 'compare_at_price' => null, 'stock' => 120, 'badge' => 'Manis', 'image_url' => 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?q=80&w=800&auto=format&fit=crop'],
                        ['name' => 'Telur Ayam Negeri 1kg', 'description' => 'Telur ayam negeri segar setiap hari dari peternak mitra lokal. Isi kurang lebih 16 butir per kilogram.', 'price' => 28000, 'compare_at_price' => null, 'stock' => 25, 'badge' => 'Segar', 'image_url' => 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?q=80&w=800&auto=format&fit=crop'],
                    ],
                ],
                [
                    'name' => 'Minuman',
                    'slug' => 'minuman',
                    'description' => 'Teman makan dan pelepas dahaga',
                    'sort_order' => 2,
                    'products' => [
                        ['name' => 'Kopi Bubuk Robusta Lampung 200g', 'description' => 'Kopi robusta sangrai medium dengan aroma kuat dan crema tebal. Digiling halus, siap seduh.', 'price' => 32000, 'compare_at_price' => null, 'stock' => 40, 'badge' => null, 'image_url' => 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=800&auto=format&fit=crop'],
                        ['name' => 'Teh Melati Celup Isi 25', 'description' => 'Teh hitam dengan aroma melati alami. Satu kotak berisi 25 kantong teh untuk stok di rumah atau kantor.', 'price' => 14500, 'compare_at_price' => null, 'stock' => 80, 'badge' => null, 'image_url' => 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?q=80&w=800&auto=format&fit=crop'],
                        ['name' => 'Susu UHT Full Cream 1L', 'description' => 'Susu UHT full cream 1 liter untuk minuman, sereal, dan resep kue. Rasa gurih alami tanpa pemanis tambahan.', 'price' => 19500, 'compare_at_price' => 22000, 'stock' => 60, 'badge' => null, 'image_url' => 'https://images.unsplash.com/photo-1550583724-b2692b85b150?q=80&w=800&auto=format&fit=crop'],
                    ],
                ],
                [
                    'name' => 'Camilan',
                    'slug' => 'camilan',
                    'description' => 'Ringan, renyah, dan nagih',
                    'sort_order' => 3,
                    'products' => [
                        ['name' => 'Keripik Singkong Balado 250g', 'description' => 'Keripik singkong tipis renyah dengan bumbu balado pedas manis. Diproduksi UMKM lokal Bandung.', 'price' => 15000, 'compare_at_price' => null, 'stock' => 90, 'badge' => null, 'image_url' => 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?q=80&w=800&auto=format&fit=crop'],
                        ['name' => 'Kacang Mete Panggang Premium 200g', 'description' => 'Kacang mete utuh dipanggang tanpa minyak berlebih, gurih alami. Cocok untuk camilan keluarga dan suguhan tamu.', 'price' => 38000, 'compare_at_price' => 45000, 'stock' => 18, 'badge' => 'Premium', 'image_url' => 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?q=80&w=800&auto=format&fit=crop'],
                    ],
                ],
            ],
        ];
    }

    /**
     * @return array{0: array<string, mixed>, 1: array<int, array<string, mixed>>}
     */
    private function kopiDataset(): array
    {
        return [
            [
                'store_name' => 'Kopi Senja',
                'tagline' => 'Diseduh perlahan, dinikmati santai',
                'description' => 'Kedai kopi rumahan dari Yogyakarta. Kami menyangrai biji kopi pilihan dari petani Gayo, Lampung, dan Toraja dalam batch kecil setiap minggu.',
                'whatsapp' => '6282212345678',
                'address' => 'Jl. Senja Raya No. 8, Yogyakarta',
                'primary_color' => '#B45309',
            ],
            [
                [
                    'name' => 'Biji Kopi',
                    'slug' => 'biji-kopi',
                    'description' => 'Sangrai segar setiap minggu',
                    'sort_order' => 1,
                    'products' => [
                        ['name' => 'Arabika Gayo Wine Process 250g', 'description' => 'Arabika dataran tinggi Gayo dengan proses wine yang menghasilkan notes buah fermentasi, manis, dan kompleks.', 'price' => 145000, 'compare_at_price' => 175000, 'stock' => 22, 'badge' => 'Single Origin', 'image_url' => 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?q=80&w=800&auto=format&fit=crop'],
                        ['name' => 'Robusta Lampung Petik Merah 250g', 'description' => 'Robusta petik merah dari dataran tinggi Lampung. Body tebal, pahit elegan, cocok untuk espresso dan kopi susu.', 'price' => 85000, 'compare_at_price' => null, 'stock' => 35, 'badge' => null, 'image_url' => 'https://images.unsplash.com/photo-1498804103079-a6351b050096?q=80&w=800&auto=format&fit=crop'],
                        ['name' => 'House Blend Senja 200g', 'description' => 'Blend khas Kopi Senja: arabika Gayo dan robusta Lampung. Seimbang untuk semua metode seduh rumahan.', 'price' => 98000, 'compare_at_price' => null, 'stock' => 28, 'badge' => 'House Blend', 'image_url' => 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=800&auto=format&fit=crop'],
                    ],
                ],
                [
                    'name' => 'Seduh & Alat',
                    'slug' => 'seduh-alat',
                    'description' => 'Peralatan seduh pilihan barista',
                    'sort_order' => 2,
                    'products' => [
                        ['name' => 'V60 Dripper Keramik', 'description' => 'Dripper V60 keramik handmade dengan aliran stabil untuk hasil seduh yang bersih dan manis.', 'price' => 165000, 'compare_at_price' => null, 'stock' => 14, 'badge' => null, 'image_url' => 'https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=800&auto=format&fit=crop'],
                        ['name' => 'French Press 350ml', 'description' => 'French press kaca borosilikat 350ml dengan plunger stainless. Praktis untuk kopi tubruk tanpa ampas.', 'price' => 210000, 'compare_at_price' => 250000, 'stock' => 9, 'badge' => null, 'image_url' => 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=800&auto=format&fit=crop'],
                    ],
                ],
                [
                    'name' => 'Siap Minum',
                    'slug' => 'siap-minum',
                    'description' => 'Diseduh hari yang sama',
                    'sort_order' => 3,
                    'products' => [
                        ['name' => 'Cold Brew Senja 250ml', 'description' => 'Cold brew 18 jam dari house blend Senja. Segar, manis alami, tanpa gula tambahan.', 'price' => 28000, 'compare_at_price' => null, 'stock' => 40, 'badge' => null, 'image_url' => 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?q=80&w=800&auto=format&fit=crop'],
                        ['name' => 'Kopi Susu Senja 250ml', 'description' => 'Espresso house blend dengan susu segar dan gula aren asli. Favorit pelanggan sejak hari pertama.', 'price' => 22000, 'compare_at_price' => null, 'stock' => 55, 'badge' => 'Favorit', 'image_url' => 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?q=80&w=800&auto=format&fit=crop'],
                    ],
                ],
            ],
        ];
    }

    /**
     * @return array{0: array<string, mixed>, 1: array<int, array<string, mixed>>}
     */
    private function starterDataset(Tenant $tenant): array
    {
        return [
            [
                'store_name' => $tenant->name,
                'tagline' => null,
                'description' => $tenant->description,
                'whatsapp' => null,
                'address' => null,
                'primary_color' => '#2563EB',
            ],
            [
                [
                    'name' => 'Produk Utama',
                    'slug' => 'produk-utama',
                    'description' => 'Contoh kategori utama toko Anda',
                    'sort_order' => 1,
                    'products' => [
                        ['name' => 'Kaos Polos Cotton 20s', 'description' => 'Contoh produk. Kaos polos bahan katun 20s, adem dan tidak mudah melar. Silakan edit produk ini dari halaman Kelola Produk.', 'price' => 75000, 'compare_at_price' => 99000, 'stock' => 20, 'badge' => 'Contoh', 'image_url' => 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800&auto=format&fit=crop'],
                        ['name' => 'Tumbler Stainless 500ml', 'description' => 'Contoh produk. Tumbler stainless tahan panas-dingin hingga 8 jam dengan tutup anti tumpah.', 'price' => 89000, 'compare_at_price' => null, 'stock' => 15, 'badge' => null, 'image_url' => 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?q=80&w=800&auto=format&fit=crop'],
                    ],
                ],
                [
                    'name' => 'Aksesori',
                    'slug' => 'aksesori',
                    'description' => 'Pelengkap produk utama',
                    'sort_order' => 2,
                    'products' => [
                        ['name' => 'Notebook A5 Dot Grid', 'description' => 'Contoh produk. Notebook A5 kertas 100gsm dengan layout dot grid untuk jurnal dan sketsa.', 'price' => 45000, 'compare_at_price' => null, 'stock' => 30, 'badge' => null, 'image_url' => 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?q=80&w=800&auto=format&fit=crop'],
                        ['name' => 'Totebag Kanvas Natural', 'description' => 'Contoh produk. Totebag kanvas natural ukuran muat laptop 14 inci dengan tali lengan.', 'price' => 55000, 'compare_at_price' => null, 'stock' => 12, 'badge' => null, 'image_url' => 'https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=800&auto=format&fit=crop'],
                        ['name' => 'Mug Keramik 400ml', 'description' => 'Contoh produk. Mug keramik 400ml dengan gagang nyaman, aman untuk microwave.', 'price' => 38000, 'compare_at_price' => null, 'stock' => 25, 'badge' => 'Contoh', 'image_url' => 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?q=80&w=800&auto=format&fit=crop'],
                    ],
                ],
            ],
        ];
    }
}
