<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pesanan', function (Blueprint $table) {
            $table->integer('id_pesanan', true);
            $table->string('kode_referensi_webads', 50)->nullable()->unique();
            $table->string('nomor_pesanan', 20)->unique();
            $table->string('nama_customer', 100);
            $table->string('nomor_whatsapp', 20);
            $table->date('tanggal_acara')->nullable();
            $table->string('lokasi_acara', 255);
            $table->text('kebutuhan_acara');
            $table->decimal('total_biaya', 12, 2)->default(0);
            $table->decimal('nominal_dp', 12, 2)->default(0);
            $table->decimal('sisa_tagihan', 12, 2)->default(0);
            $table->enum('status_pesanan', [
                'Menunggu Validasi',
                'Menunggu Konfirmasi Tanggal',
                'Tervalidasi',
                'Perlu Klarifikasi',
                'Ditolak',
                'DP Terbayar',
                'Acara Selesai',
            ])->default('Menunggu Validasi');
            $table->enum('status_dp', [
                'Belum Dapat Dibayar',
                'Menunggu Pembayaran DP',
                'Menunggu Verifikasi',
                'Terverifikasi',
                'Ditolak',
            ])->default('Belum Dapat Dibayar');
            $table->enum('status_pelunasan', [
                'Belum Lunas',
                'Menunggu Verifikasi',
                'Ditolak',
                'Lunas',
            ])->default('Belum Lunas');
            $table->text('alasan_status')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();

            $table->index('tanggal_acara', 'idx_tanggal_acara');
            $table->index('status_pesanan', 'idx_status');
            $table->index(['nomor_pesanan', 'nomor_whatsapp'], 'idx_akses');
        });

        Schema::create('detail_pesanan', function (Blueprint $table) {
            $table->integer('id_detail', true);
            $table->integer('id_pesanan');
            $table->integer('id_paket')->nullable();
            $table->integer('id_produk')->nullable();
            $table->enum('jenis_item', ['Produk', 'Paket']);
            $table->string('nama_item', 150);
            $table->decimal('harga_satuan', 12, 2);
            $table->integer('jumlah')->default(1);
            $table->decimal('subtotal', 12, 2);

            $table->foreign('id_pesanan')
                ->references('id_pesanan')
                ->on('pesanan')
                ->onDelete('cascade');
            $table->foreign('id_paket')
                ->references('id_paket')
                ->on('paket');
            $table->foreign('id_produk')
                ->references('id_produk')
                ->on('produk');
        });

        Schema::create('pembayaran', function (Blueprint $table) {
            $table->integer('id_pembayaran', true);
            $table->integer('id_pesanan');
            $table->enum('jenis_pembayaran', ['DP', 'Pelunasan']);
            $table->decimal('nominal', 12, 2);
            $table->string('bukti_transfer', 255)->nullable();
            $table->enum('format_bukti', ['JPG', 'JPEG', 'PNG', 'PDF'])->nullable();
            $table->integer('ukuran_bukti_kb')->nullable();
            $table->date('tanggal_pembayaran')->nullable();
            $table->enum('status_verifikasi', [
                'Menunggu Verifikasi',
                'Terverifikasi',
                'Ditolak',
            ])->default('Menunggu Verifikasi');
            $table->text('alasan_penolakan')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->foreign('id_pesanan')
                ->references('id_pesanan')
                ->on('pesanan');
            $table->index(['id_pesanan', 'jenis_pembayaran'], 'idx_pesanan_jenis');
        });

        Schema::create('invoice', function (Blueprint $table) {
            $table->integer('id_invoice', true);
            $table->integer('id_pesanan')->unique();
            $table->string('nomor_invoice', 30)->unique();
            $table->decimal('total_harga', 12, 2);
            $table->decimal('nominal_dp', 12, 2);
            $table->decimal('total_dibayar', 12, 2)->default(0);
            $table->decimal('sisa_tagihan', 12, 2);
            $table->enum('status_pembayaran', [
                'Menunggu Pembayaran DP',
                'DP Terverifikasi',
                'Lunas',
            ])->default('Menunggu Pembayaran DP');
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();

            $table->foreign('id_pesanan')
                ->references('id_pesanan')
                ->on('pesanan');
        });

        if (DB::getDriverName() === 'mysql') {
            DB::statement("ALTER TABLE pesanan ADD CONSTRAINT chk_pesanan_whatsapp CHECK (nomor_whatsapp REGEXP '^08[0-9]{8,11}$')");
            DB::statement('ALTER TABLE detail_pesanan ADD CONSTRAINT chk_detail_jumlah CHECK (jumlah > 0)');
            DB::statement('ALTER TABLE detail_pesanan ADD CONSTRAINT chk_detail_item CHECK ((id_paket IS NOT NULL) <> (id_produk IS NOT NULL))');
            DB::statement('ALTER TABLE pembayaran ADD CONSTRAINT chk_pembayaran_ukuran CHECK (ukuran_bukti_kb <= 5120)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('invoice');
        Schema::dropIfExists('pembayaran');
        Schema::dropIfExists('detail_pesanan');
        Schema::dropIfExists('pesanan');
    }
};
