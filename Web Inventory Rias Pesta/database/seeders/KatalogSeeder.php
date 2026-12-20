<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class KatalogSeeder extends Seeder
{
    public function run(): void
    {
        // Kategori Paket
        foreach (['House Wedding', 'Wedding Gedung', 'Photo-Video'] as $nama) {
            DB::table('kategori_paket')->updateOrInsert(['nama' => $nama], ['nama' => $nama]);
        }
        $katPaket = DB::table('kategori_paket')->pluck('id_kategori_paket', 'nama');

        // Kategori Komponen
        foreach (['Dekorasi', 'Tenda', 'Attire & Makeup', 'Include'] as $nama) {
            DB::table('kategori_komponen')->updateOrInsert(['nama' => $nama], ['nama' => $nama]);
        }
        $katKomp = DB::table('kategori_komponen')->pluck('id_kategori_komponen', 'nama');

        // Komponen
        $komponenByKat = [
            'Dekorasi' => [
                'Pelaminan + Pentas', 'Mini Garden', 'Lighting Pelaminan', 'Dekor Kamar',
                'Wedding Gate', 'Wedding Sign', 'Dekorasi Set Akad Nikah', 'Kotak Duit',
                'Kain Dinding', 'Dekor Utama (L x T)', 'Standing Jalan / Pargola',
                'Standing Flower', 'Karpet',
            ],
            'Tenda' => [
                'Tenda', 'Kursi + Sampul', 'Pentas Orgen', 'Blower', 'Meja Hidangan',
                'Meja Pondok', 'Meja Tamu', 'Meja Bulat', 'Pintu Masuk', 'Janur',
            ],
            'Attire & Makeup' => [
                'Baju Akad', 'Baju Resepsi', 'Baju Besan', 'Aksesoris Pengantin',
                'Makeup Pengantin Akad + Resepsi', 'Makeup Touch Up Resepsi', 'Makeup Orang Tua',
            ],
            'Include' => [
                'Orgen Sound', 'Henna', 'MC Akad', 'MC', 'Musik Orgen',
                'Musik Akustik + Saxo/Keyboard', 'Foto & Video', 'Team WO',
            ],
        ];

        foreach ($komponenByKat as $kat => $items) {
            foreach ($items as $nama) {
                DB::table('komponen')->updateOrInsert(
                    ['nama' => $nama],
                    ['id_kategori_komponen' => $katKomp[$kat]]
                );
            }
        }
        $komponenIds = DB::table('komponen')->pluck('id_komponen', 'nama');

        // Paket (8 aktif, 3 Photo-Video nonaktif)
        $paketList = [
            ['House Wedding', 'House Wedding Silver', 'Paket pernikahan di rumah: dekorasi, tenda, attire & makeup.', 8000000, 'Aktif'],
            ['House Wedding', 'House Wedding Gold', 'Paket pernikahan di rumah, termasuk orgen sound, henna, MC akad.', 14000000, 'Aktif'],
            ['House Wedding', 'House Wedding Platinum I', 'Paket pernikahan di rumah, termasuk orgen sound, henna, MC akad.', 16500000, 'Aktif'],
            ['House Wedding', 'House Wedding Platinum II', 'Paket pernikahan di rumah, termasuk orgen sound, henna, MC akad.', 18000000, 'Aktif'],
            ['House Wedding', 'House Wedding Diamond I', 'Paket pernikahan di rumah, termasuk orgen sound, henna, MC akad.', 20000000, 'Aktif'],
            ['House Wedding', 'House Wedding Diamond II', 'Paket pernikahan di rumah, termasuk orgen sound, henna, MC akad.', 22000000, 'Aktif'],
            ['Wedding Gedung', 'Wedding Gedung Orgen', 'Paket wedding gedung dengan musik orgen. Harga belum termasuk sewa gedung.', 24000000, 'Aktif'],
            ['Wedding Gedung', 'Wedding Gedung Akustik', 'Paket wedding gedung dengan musik akustik + saxo/keyboard. Harga belum termasuk sewa gedung.', 26000000, 'Aktif'],
            ['Photo-Video', 'Photo-Video Qalixa Pictures', 'Akad-Resepsi: 120 lembar cetak 4R, 1 cetak 20R, 1 cetak 18R, 2 frame ukir 20R & 18R, 1 album magnetic 10 sheet, video cinematik 5-6 menit, 1 fotografer, 1 videografer, semua file di-backup di FD.', 0, 'Nonaktif'],
            ['Photo-Video', 'Photo-Video Kalavisual.co', 'Akad-Resepsi: cetak 18R 1 unit, cetak 4R 100 unit, album magnetic, cinematic 4 menit, foto all file edit, 1 fotografer, 1 videografer, 1 asisten.', 0, 'Nonaktif'],
            ['Photo-Video', 'Photo-Video EPC Picture', 'Akad-Resepsi: 16R + frame, 10RS + frame, 4R 100 lembar, file di-backup di FD, video cinematik, 2 fotografer.', 0, 'Nonaktif'],
        ];

        foreach ($paketList as [$kat, $nama, $deskripsi, $harga, $status]) {
            DB::table('paket')->updateOrInsert(
                ['nama' => $nama],
                [
                    'id_kategori_paket' => $katPaket[$kat],
                    'deskripsi' => $deskripsi,
                    'harga' => $harga,
                    'status_ketersediaan' => $status,
                ]
            );
        }
        $paketIds = DB::table('paket')->pluck('id_paket', 'nama');

        // Isi paket House Wedding
        $commonHouse = [
            ['Lighting Pelaminan', null, null],
            ['Wedding Gate', null, null],
            ['Wedding Sign', null, null],
            ['Pentas Orgen', null, null],
            ['Janur', 1, null],
            ['Kain Dinding', null, null],
            ['Baju Akad', 1, '1 pasang'],
            ['Aksesoris Pengantin', null, null],
            ['Makeup Pengantin Akad + Resepsi', null, null],
            ['Makeup Touch Up Resepsi', null, null],
            ['Makeup Orang Tua', 2, null],
        ];

        $nonSilverHouse = [
            ['Mini Garden', null, null],
            ['Dekorasi Set Akad Nikah', null, null],
            ['Orgen Sound', null, 'Pukul 17.00 WIB'],
            ['Henna', null, null],
            ['MC Akad', null, null],
        ];

        $houseSpecific = [
            'House Wedding Silver' => [
                ['Pelaminan + Pentas', null, 'Pentas 4M'],
                ['Tenda', 3, 'Standar 4x6'],
                ['Kursi + Sampul', 80, null],
                ['Meja Hidangan', 1, null],
                ['Meja Pondok', 1, null],
                ['Meja Tamu', 1, null],
                ['Pintu Masuk', 1, 'Lembayung'],
                ['Kotak Duit', 1, null],
                ['Baju Resepsi', 1, '1 pasang'],
            ],
            'House Wedding Gold' => [
                ['Pelaminan + Pentas', null, 'Pentas 4x4 / 4x6'],
                ['Tenda', 3, 'Semi Balon 4x6'],
                ['Kursi + Sampul', 100, null],
                ['Blower', 2, null],
                ['Karpet', null, 'Karpet jalan lebih kurang 20M'],
                ['Meja Hidangan', 2, null],
                ['Meja Pondok', 2, null],
                ['Meja Tamu', 1, null],
                ['Pintu Masuk', 1, 'Kerucut'],
                ['Kotak Duit', 1, null],
                ['Baju Resepsi', 1, '1 pasang'],
            ],
            'House Wedding Platinum I' => [
                ['Pelaminan + Pentas', null, 'Pentas 6M'],
                ['Dekor Kamar', null, null],
                ['Tenda', 4, 'Semi Balon 4x6'],
                ['Kursi + Sampul', 150, null],
                ['Blower', 3, null],
                ['Karpet', null, 'Full Karpet'],
                ['Meja Bulat', 2, null],
                ['Meja Hidangan', 2, null],
                ['Meja Pondok', 2, null],
                ['Meja Tamu', 2, null],
                ['Pintu Masuk', 1, 'Kerucut'],
                ['Kotak Duit', 2, null],
                ['Baju Resepsi', 2, '2 pasang'],
                ['Baju Besan', 2, '2 pasang'],
            ],
            'House Wedding Platinum II' => [
                ['Pelaminan + Pentas', null, 'Pentas 6M'],
                ['Dekor Kamar', null, null],
                ['Tenda', 4, 'Balon 4x6'],
                ['Kursi + Sampul', 150, null],
                ['Blower', 3, null],
                ['Karpet', null, 'Full Karpet'],
                ['Meja Bulat', 2, null],
                ['Meja Hidangan', 2, null],
                ['Meja Pondok', 2, null],
                ['Meja Tamu', 2, null],
                ['Pintu Masuk', 1, 'Kerucut'],
                ['Kotak Duit', 2, null],
                ['Baju Resepsi', 2, '2 pasang'],
                ['Baju Besan', 2, '2 pasang'],
            ],
            'House Wedding Diamond I' => [
                ['Pelaminan + Pentas', null, 'Pentas 6M'],
                ['Dekor Kamar', null, null],
                ['Tenda', 4, 'Semi Balon 6x6'],
                ['Kursi + Sampul', 200, null],
                ['Blower', 4, null],
                ['Karpet', null, 'Full Karpet'],
                ['Meja Bulat', 3, null],
                ['Meja Hidangan', 2, null],
                ['Meja Pondok', 2, null],
                ['Meja Tamu', 2, null],
                ['Pintu Masuk', 2, 'Kerucut'],
                ['Kotak Duit', 2, null],
                ['Baju Resepsi', 2, '2 pasang'],
                ['Baju Besan', 2, '2 pasang'],
            ],
            'House Wedding Diamond II' => [
                ['Pelaminan + Pentas', null, 'Pentas 6M'],
                ['Dekor Kamar', null, null],
                ['Tenda', 4, 'Balon 6x6'],
                ['Kursi + Sampul', 200, null],
                ['Blower', 4, null],
                ['Karpet', null, 'Full Karpet'],
                ['Meja Bulat', 3, null],
                ['Meja Hidangan', 2, null],
                ['Meja Pondok', 2, null],
                ['Meja Tamu', 2, null],
                ['Pintu Masuk', 2, 'Kerucut'],
                ['Kotak Duit', 2, null],
                ['Baju Resepsi', 2, '2 pasang'],
                ['Baju Besan', 2, '2 pasang'],
            ],
        ];

        $upsertPivot = function (string $paketNama, string $komponenNama, ?int $jumlah, ?string $keterangan) use ($paketIds, $komponenIds): void {
            DB::table('paket_komponen')->updateOrInsert(
                [
                    'id_paket' => $paketIds[$paketNama],
                    'id_komponen' => $komponenIds[$komponenNama],
                ],
                [
                    'jumlah' => $jumlah,
                    'keterangan' => $keterangan,
                ]
            );
        };

        foreach (array_keys($houseSpecific) as $paketNama) {
            foreach ($commonHouse as [$komp, $jml, $spek]) {
                $upsertPivot($paketNama, $komp, $jml, $spek);
            }
            if ($paketNama !== 'House Wedding Silver') {
                foreach ($nonSilverHouse as [$komp, $jml, $spek]) {
                    $upsertPivot($paketNama, $komp, $jml, $spek);
                }
            }
            foreach ($houseSpecific[$paketNama] as [$komp, $jml, $spek]) {
                $upsertPivot($paketNama, $komp, $jml, $spek);
            }
            if (in_array($paketNama, ['House Wedding Diamond I', 'House Wedding Diamond II'], true)) {
                $upsertPivot($paketNama, 'Kain Dinding', null, 'Full');
            }
        }

        // Isi paket Wedding Gedung
        $gedungCommon = [
            ['Dekor Utama (L x T)', null, 'L 12 x T 4 Meter'],
            ['Mini Garden', null, null],
            ['Lighting Pelaminan', null, null],
            ['Standing Jalan / Pargola', null, null],
            ['Standing Flower', null, null],
            ['Karpet', null, 'Karpet Jalan'],
            ['Wedding Gate', null, null],
            ['Wedding Sign', null, 'Kaca/Akrilik'],
            ['Dekorasi Set Akad Nikah', null, null],
            ['Kotak Duit', 2, 'Kotak Amplop'],
            ['Baju Akad', 1, '1 pasang'],
            ['Baju Resepsi', 2, '2 pasang'],
            ['Baju Besan', 2, '2 pasang'],
            ['Aksesoris Pengantin', null, null],
            ['Makeup Pengantin Akad + Resepsi', null, null],
            ['Makeup Touch Up Resepsi', null, null],
            ['Makeup Orang Tua', 2, null],
            ['Henna', null, '@linihenna_mc'],
            ['MC', null, '@hanadhiya_k, @fifahmc, @linihenna_mc'],
            ['Foto & Video', null, '@qalixa_pictures, @kalavisual.co, @epc_picture'],
            ['Team WO', 5, '5 orang'],
        ];

        foreach (['Wedding Gedung Orgen', 'Wedding Gedung Akustik'] as $paketNama) {
            foreach ($gedungCommon as [$komp, $jml, $spek]) {
                $upsertPivot($paketNama, $komp, $jml, $spek);
            }
        }
        $upsertPivot('Wedding Gedung Orgen', 'Musik Orgen', null, 's/d selesai');
        $upsertPivot('Wedding Gedung Akustik', 'Musik Akustik + Saxo/Keyboard', null, 's/d selesai');

        // Isi fasilitas & layanan untuk paket House Wedding & Wedding Gedung
        $targetPaketIds = DB::table('paket')
            ->whereIn('id_kategori_paket', [$katPaket['House Wedding'], $katPaket['Wedding Gedung']])
            ->pluck('id_paket');

        foreach ($targetPaketIds as $pid) {
            $rows = DB::table('paket_komponen as pk')
                ->join('komponen as k', 'k.id_komponen', '=', 'pk.id_komponen')
                ->where('pk.id_paket', $pid)
                ->orderBy('k.id_komponen')
                ->select('k.nama', 'pk.jumlah', 'pk.keterangan')
                ->get();

            $fasilitas = $rows->map(function ($r) {
                $text = $r->nama;
                if ($r->jumlah !== null) {
                    $text .= ' x' . $r->jumlah;
                }
                if ($r->keterangan !== null) {
                    $text .= ' (' . $r->keterangan . ')';
                }
                return $text;
            })->implode(', ');

            DB::table('paket')
                ->where('id_paket', $pid)
                ->update([
                    'fasilitas' => $fasilitas,
                    'layanan' => 'Pengiriman, pemasangan, dan pembongkaran perlengkapan',
                ]);
        }

        // Produk satuan
        $produkList = [
            ['Sewa Baju Dewasa', 'Penyewaan baju dewasa. Harga mulai dari Rp100.000, tergantung model.', 'Sewa Baju', 100000],
            ['Sewa Baju Anak', 'Penyewaan baju anak. Harga mulai dari Rp75.000, tergantung model.', 'Sewa Baju', 75000],
            ['Sewa Kebaya Dewasa Maroon', 'Penyewaan kebaya dewasa warna maroon (contoh dari skenario).', 'Sewa Baju', 100000],
        ];

        foreach ($produkList as [$nama, $deskripsi, $kategori, $harga]) {
            DB::table('produk')->updateOrInsert(
                ['nama' => $nama],
                [
                    'deskripsi' => $deskripsi,
                    'kategori' => $kategori,
                    'harga' => $harga,
                    'status_ketersediaan' => 'Aktif',
                ]
            );
        }
    }
}
