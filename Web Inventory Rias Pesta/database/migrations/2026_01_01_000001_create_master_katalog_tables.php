<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kategori_paket', function (Blueprint $table) {
            $table->integer('id_kategori_paket', true);
            $table->string('nama', 50)->unique();
        });

        Schema::create('paket', function (Blueprint $table) {
            $table->integer('id_paket', true);
            $table->integer('id_kategori_paket');
            $table->string('nama', 100)->unique();
            $table->text('deskripsi')->nullable();
            $table->string('gambar_url', 255)->nullable();
            $table->decimal('harga', 12, 2);
            $table->text('fasilitas')->nullable();
            $table->text('layanan')->nullable();
            $table->enum('status_ketersediaan', ['Aktif', 'Nonaktif'])->default('Aktif');
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();

            $table->foreign('id_kategori_paket')
                ->references('id_kategori_paket')
                ->on('kategori_paket');
        });

        Schema::create('kategori_komponen', function (Blueprint $table) {
            $table->integer('id_kategori_komponen', true);
            $table->string('nama', 50)->unique();
        });

        Schema::create('komponen', function (Blueprint $table) {
            $table->integer('id_komponen', true);
            $table->integer('id_kategori_komponen');
            $table->string('nama', 100)->unique();

            $table->foreign('id_kategori_komponen')
                ->references('id_kategori_komponen')
                ->on('kategori_komponen');
        });

        Schema::create('paket_komponen', function (Blueprint $table) {
            $table->integer('id_paket');
            $table->integer('id_komponen');
            $table->integer('jumlah')->nullable();
            $table->string('keterangan', 150)->nullable();

            $table->primary(['id_paket', 'id_komponen']);
            $table->foreign('id_paket')
                ->references('id_paket')
                ->on('paket')
                ->onDelete('cascade');
            $table->foreign('id_komponen')
                ->references('id_komponen')
                ->on('komponen');
        });

        Schema::create('produk', function (Blueprint $table) {
            $table->integer('id_produk', true);
            $table->string('nama', 100)->unique();
            $table->text('deskripsi')->nullable();
            $table->enum('kategori', ['House Wedding', 'Wedding Gedung', 'Photo-Video', 'Sewa Baju'])->default('Sewa Baju');
            $table->string('gambar_url', 255)->nullable();
            $table->decimal('harga', 12, 2);
            $table->text('fasilitas')->nullable();
            $table->text('layanan')->nullable();
            $table->enum('status_ketersediaan', ['Aktif', 'Nonaktif'])->default('Aktif');
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();
        });

        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE paket ADD CONSTRAINT chk_paket_harga CHECK (harga >= 0)');
            DB::statement('ALTER TABLE produk ADD CONSTRAINT chk_produk_harga CHECK (harga >= 0)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('produk');
        Schema::dropIfExists('paket_komponen');
        Schema::dropIfExists('komponen');
        Schema::dropIfExists('kategori_komponen');
        Schema::dropIfExists('paket');
        Schema::dropIfExists('kategori_paket');
    }
};
