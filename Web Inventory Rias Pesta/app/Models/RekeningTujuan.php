<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;

class RekeningTujuan extends Model
{
    protected $table = 'rekening_tujuan';

    protected $primaryKey = 'id_rekening';

    public $timestamps = false;

    protected $fillable = [
        'nama_bank',
        'nomor_rekening',
        'nama_pemilik',
        'status_ketersediaan',
    ];

    public static function ambilDaftarRekening(?string $cari = null): Collection
    {
        return static::query()
            ->when($cari !== null && trim($cari) !== '', function ($q) use ($cari) {
                $term = '%'.trim($cari).'%';
                $q->where(function ($sub) use ($term) {
                    $sub->where('nama_bank', 'like', $term)
                        ->orWhere('nomor_rekening', 'like', $term)
                        ->orWhere('nama_pemilik', 'like', $term);
                });
            })
            ->orderBy('id_rekening')
            ->get();
    }

    public static function ambilDataRekening(int $id): ?self
    {
        return static::query()->find($id);
    }

    public static function ambilRekeningAktif(): ?self
    {
        return static::query()
            ->where('status_ketersediaan', 'Aktif')
            ->orderBy('id_rekening')
            ->first();
    }

    public static function ambilSemuaRekeningAktif(): Collection
    {
        return static::query()
            ->where('status_ketersediaan', 'Aktif')
            ->orderBy('id_rekening')
            ->get();
    }

    public static function jumlahRekeningAktif(): int
    {
        return static::query()
            ->where('status_ketersediaan', 'Aktif')
            ->count();
    }

    public static function simpanRekening(array $data, ?self $existing = null): self
    {
        $rekening = $existing ?? new self();
        $rekening->fill($data);
        $rekening->save();

        return $rekening->fresh();
    }

    public function aktifkanRekening(): void
    {
        $this->status_ketersediaan = 'Aktif';
        $this->save();
    }

    public function nonaktifkanRekening(): void
    {
        $this->status_ketersediaan = 'Nonaktif';
        $this->save();
    }
}
