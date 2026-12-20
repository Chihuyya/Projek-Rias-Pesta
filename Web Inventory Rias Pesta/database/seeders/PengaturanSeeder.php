<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PengaturanSeeder extends Seeder
{
    public function run(): void
    {
        $pengaturan = [
            ['kunci' => 'persentase_dp', 'nilai' => '50', 'keterangan' => 'Persentase DP dari total biaya'],
            ['kunci' => 'maks_ukuran_bukti_mb', 'nilai' => '5', 'keterangan' => 'Ukuran maksimal bukti transfer'],
            ['kunci' => 'maks_login_gagal', 'nilai' => '5', 'keterangan' => 'Batas login gagal berturut-turut'],
            ['kunci' => 'durasi_blokir_menit', 'nilai' => '15', 'keterangan' => 'Lama pembatasan login'],
            ['kunci' => 'masa_token_reset_menit', 'nilai' => '30', 'keterangan' => 'Masa berlaku token reset password'],
        ];

        foreach ($pengaturan as $row) {
            DB::table('pengaturan')->updateOrInsert(
                ['kunci' => $row['kunci']],
                ['nilai' => $row['nilai'], 'keterangan' => $row['keterangan']]
            );
        }

        if (DB::table('rekening_tujuan')->count() === 0) {
            DB::table('rekening_tujuan')->insert([
                'nama_bank' => 'Bank BRI',
                'nomor_rekening' => '1234-5678-9012',
                'nama_pemilik' => 'Rias Pesta',
                'status_ketersediaan' => 'Aktif',
            ]);
        }
    }
}
