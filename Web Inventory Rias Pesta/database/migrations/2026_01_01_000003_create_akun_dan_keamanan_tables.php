<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('akun', function (Blueprint $table) {
            $table->integer('id_akun', true);
            $table->string('nama', 100);
            $table->string('email', 100)->unique();
            $table->string('kata_sandi_hash', 255);
            $table->integer('jumlah_percobaan_gagal')->default(0);
            $table->dateTime('batas_akses_sampai')->nullable();
        });

        Schema::create('token_reset', function (Blueprint $table) {
            $table->integer('id_token', true);
            $table->integer('id_akun');
            $table->string('token', 100)->unique();
            $table->dateTime('waktu_kedaluwarsa');
            $table->boolean('sudah_digunakan')->default(false);

            $table->foreign('id_akun')
                ->references('id_akun')
                ->on('akun')
                ->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('token_reset');
        Schema::dropIfExists('akun');
    }
};
