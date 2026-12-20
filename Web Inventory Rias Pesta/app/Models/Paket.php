<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Paket extends Model
{
    protected $table = 'paket';

    protected $primaryKey = 'id_paket';

    protected $fillable = [
        'id_kategori_paket',
        'nama',
        'deskripsi',
        'gambar_url',
        'harga',
        'fasilitas',
        'layanan',
        'status_ketersediaan',
    ];

    protected function casts(): array
    {
        return [
            'id_kategori_paket' => 'integer',
            'harga' => 'float',
        ];
    }

    public function kategori(): BelongsTo
    {
        return $this->belongsTo(KategoriPaket::class, 'id_kategori_paket', 'id_kategori_paket');
    }

    public function komponens(): BelongsToMany
    {
        return $this->belongsToMany(Komponen::class, 'paket_komponen', 'id_paket', 'id_komponen')
            ->withPivot(['jumlah', 'keterangan']);
    }

    public static function ambilDaftarPaket(?string $cari = null, ?string $kategori = null): Collection
    {
        return static::query()
            ->with(['kategori', 'komponens.kategori'])
            ->when($cari !== null && trim($cari) !== '', function ($q) use ($cari) {
                $q->where('nama', 'like', '%'.trim($cari).'%');
            })
            ->when($kategori !== null && trim($kategori) !== '' && $kategori !== 'Semua', function ($q) use ($kategori) {
                $q->whereHas('kategori', fn ($kq) => $kq->where('nama', $kategori));
            })
            ->orderByDesc('id_paket')
            ->get();
    }

    public static function ambilDataPaket(int $id): ?self
    {
        return static::query()->with(['kategori', 'komponens.kategori'])->find($id);
    }

    public static function simpanPaket(array $data, ?self $existing = null): self
    {
        $paket = $existing ?? new self();
        $paket->fill($data);
        $paket->save();

        return $paket->fresh(['kategori', 'komponens.kategori']);
    }

    public function aktifkanPaket(): void
    {
        $this->status_ketersediaan = 'Aktif';
        $this->save();
    }

    public function nonaktifkanPaket(): void
    {
        $this->status_ketersediaan = 'Nonaktif';
        $this->save();
    }
}
