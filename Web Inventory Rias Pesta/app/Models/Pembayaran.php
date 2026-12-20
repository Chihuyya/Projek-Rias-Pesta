<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Pembayaran extends Model
{
    protected $table = 'pembayaran';

    protected $primaryKey = 'id_pembayaran';

    public const UPDATED_AT = null;

    protected $fillable = [
        'id_pesanan',
        'jenis_pembayaran',
        'nominal',
        'bukti_transfer',
        'format_bukti',
        'ukuran_bukti_kb',
        'tanggal_pembayaran',
        'status_verifikasi',
        'alasan_penolakan',
    ];

    protected function casts(): array
    {
        return [
            'nominal' => 'float',
            'ukuran_bukti_kb' => 'integer',
            'tanggal_pembayaran' => 'date:Y-m-d',
            'created_at' => 'datetime',
        ];
    }

    public function pesanan(): BelongsTo
    {
        return $this->belongsTo(Pesanan::class, 'id_pesanan', 'id_pesanan');
    }

    public static function ambilPembayaranMenungguVerifikasi(): Collection
    {
        return static::query()
            ->with('pesanan')
            ->where('status_verifikasi', 'Menunggu Verifikasi')
            ->orderByDesc('id_pembayaran')
            ->get();
    }

    public static function cariDataPembayaran(int $id): ?self
    {
        return static::query()->with('pesanan.invoice')->find($id);
    }

    public static function ambilDataPembayaran(int $id): ?self
    {
        return static::cariDataPembayaran($id);
    }

    public static function ambilBuktiDp(int $idPesanan): ?self
    {
        return static::query()
            ->where('id_pesanan', $idPesanan)
            ->where('jenis_pembayaran', 'DP')
            ->orderByDesc('id_pembayaran')
            ->first();
    }

    public static function ambilBuktiPelunasan(int $idPesanan): ?self
    {
        return static::query()
            ->where('id_pesanan', $idPesanan)
            ->where('jenis_pembayaran', 'Pelunasan')
            ->orderByDesc('id_pembayaran')
            ->first();
    }

    public static function periksaBuktiPelunasan(int $idPesanan): bool
    {
        return static::query()
            ->where('id_pesanan', $idPesanan)
            ->where('jenis_pembayaran', 'Pelunasan')
            ->exists();
    }

    public static function simpanBukti(array $data): self
    {
        return static::query()->create($data);
    }

    public function ambilAlasanPenolakan(): ?string
    {
        return $this->alasan_penolakan;
    }

    public function simpanAlasanPenolakan(string $alasan): void
    {
        $this->status_verifikasi = 'Ditolak';
        $this->alasan_penolakan = $alasan;
        $this->save();
    }

    public function catatTanggalPembayaran(string $tanggal): void
    {
        $this->tanggal_pembayaran = $tanggal;
        $this->save();
    }

    public function ubahStatusVerifikasi(string $status): void
    {
        $this->status_verifikasi = $status;
        $this->save();
    }
}
