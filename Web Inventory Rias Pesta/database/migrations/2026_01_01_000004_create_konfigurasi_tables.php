<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rekening_tujuan', function (Blueprint $table) {
            $table->integer('id_rekening', true);
            $table->string('nama_bank', 50);
            $table->string('nomor_rekening', 30);
            $table->string('nama_pemilik', 100);
            $table->enum('status_ketersediaan', ['Aktif', 'Nonaktif'])->default('Aktif');
        });

        Schema::create('pengaturan', function (Blueprint $table) {
            $table->string('kunci', 50)->primary();
            $table->string('nilai', 100);
            $table->string('keterangan', 150)->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pengaturan');
        Schema::dropIfExists('rekening_tujuan');
    }
};
