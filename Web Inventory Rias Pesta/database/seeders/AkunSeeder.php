<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AkunSeeder extends Seeder
{
    public function run(): void
    {
        $password = env('ADMIN_INITIAL_PASSWORD');

        if (empty($password)) {
            throw new \RuntimeException(
                'ADMIN_INITIAL_PASSWORD belum diisi di file .env. Isi terlebih dahulu sebelum menjalankan seeder akun.'
            );
        }

        DB::table('akun')->updateOrInsert(
            ['email' => 'admin@riaspesta.test'],
            [
                'nama' => 'Siti Rahmawati',
                'kata_sandi_hash' => Hash::make($password),
                'jumlah_percobaan_gagal' => 0,
                'batas_akses_sampai' => null,
            ]
        );
    }
}
