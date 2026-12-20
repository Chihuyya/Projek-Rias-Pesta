<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Pesanan extends Model
{
    protected $table = 'pesanan';

    protected $primaryKey = 'id_pesanan';

    protected $fillable = [
        'kode_referensi_webads',
        'nomor_pesanan',
        'nama_customer',
        'nomor_whatsapp',
        'tanggal_acara',
        'lokasi_acara',
        'kebutuhan_acara',
        'total_biaya',
        'nominal_dp',
        'sisa_tagihan',
        'status_pesanan',
        'status_dp',
        'status_pelunasan',
        'alasan_status',
    ];

    protected function casts(): array
    {
        return [
            'tanggal_acara' => 'date:Y-m-d',
            'total_biaya' => 'float',
            'nominal_dp' => 'float',
            'sisa_tagihan' => 'float',
        ];
    }

    public function details(): HasMany
    {
        return $this->hasMany(DetailPesanan::class, 'id_pesanan', 'id_pesanan');
    }

    public function pembayarans(): HasMany
    {
        return $this->hasMany(Pembayaran::class, 'id_pesanan', 'id_pesanan');
    }

    public function invoice(): HasOne
    {
        return $this->hasOne(Invoice::class, 'id_pesanan', 'id_pesanan');
    }

    public static function normalisasiWhatsApp(string $raw): string
    {
        $clean = preg_replace('/[\s\-().]+/', '', trim($raw)) ?? '';
        if (str_starts_with($clean, '+62')) {
            $clean = '0'.substr($clean, 3);
        } elseif (str_starts_with($clean, '62')) {
            $clean = '0'.substr($clean, 2);
        }

        return $clean;
    }

    public static function ambilDaftarPesanan(?string $status = null, ?string $cari = null): Collection
    {
        return static::query()
            ->with(['details', 'invoice', 'pembayarans'])
            ->when($status !== null && trim($status) !== '' && $status !== 'Semua', function ($q) use ($status) {
                $q->where('status_pesanan', $status);
            })
            ->when($cari !== null && trim($cari) !== '', function ($q) use ($cari) {
                $term = '%'.trim($cari).'%';
                $q->where(function ($sub) use ($term) {
                    $sub->where('nomor_pesanan', 'like', $term)
                        ->orWhere('nama_customer', 'like', $term);
                });
            })
            ->orderByDesc('id_pesanan')
            ->get();
    }

    public static function ambilPesananMasuk(): Collection
    {
        return static::ambilDaftarPesanan('Menunggu Validasi');
    }

    public static function cariDataPesanan(string $nomor): ?self
    {
        return static::query()
            ->with(['details', 'invoice', 'pembayarans'])
            ->where('nomor_pesanan', trim($nomor))
            ->first();
    }

    public static function ambilDataPesanan(string $nomor): ?self
    {
        return static::cariDataPesanan($nomor);
    }

    public static function cocokkanDataAkses(string $nomorPesanan, string $nomorWhatsapp): ?self
    {
        $wa = static::normalisasiWhatsApp($nomorWhatsapp);

        return static::query()
            ->with(['details', 'invoice', 'pembayarans'])
            ->where('nomor_pesanan', trim($nomorPesanan))
            ->where('nomor_whatsapp', $wa)
            ->first();
    }

    public function ambilDetailPesanan(): Collection
    {
        return $this->details;
    }

    public function ambilDataTagihan(): array
    {
        return [
            'total_biaya' => (float) $this->total_biaya,
            'nominal_dp' => (float) $this->nominal_dp,
            'sisa_tagihan' => (float) $this->sisa_tagihan,
        ];
    }

    public function ambilSisaTagihan(): float
    {
        return (float) $this->sisa_tagihan;
    }

    public function ambilStatusDp(): string
    {
        return $this->status_dp;
    }

    public function ambilStatusPesanan(): string
    {
        return $this->status_pesanan;
    }

    public static function simpanPesanan(array $data): self
    {
        return static::query()->create($data);
    }

    public function ubahStatusPesanan(string $status): void
    {
        $this->status_pesanan = $status;
        $this->save();
    }

    public function ubahStatusDp(string $statusDp): void
    {
        $this->status_dp = $statusDp;
        $this->save();
    }

    public function ubahStatusPelunasan(string $statusPelunasan): void
    {
        $this->status_pelunasan = $statusPelunasan;
        $this->save();
    }

    public function simpanStatusDanAlasan(string $status, ?string $alasan = null): void
    {
        $this->status_pesanan = $status;
        $this->alasan_status = $alasan;
        $this->save();
    }

    public function pertahankanStatusDp(): void
    {
        // Eksplisit mempertahankan status DP sebelumnya.
    }

    public function pertahankanStatusPelunasan(): void
    {
        // Eksplisit mempertahankan status pelunasan sebelumnya.
    }
}
