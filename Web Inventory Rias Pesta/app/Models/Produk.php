<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;

class Produk extends Model
{
    protected $table = 'produk';

    protected $primaryKey = 'id_produk';

    protected $fillable = [
        'nama',
        'deskripsi',
        'kategori',
        'gambar_url',
        'harga',
        'fasilitas',
        'layanan',
        'status_ketersediaan',
    ];

    protected function casts(): array
    {
        return [
            'harga' => 'float',
        ];
    }

    public static function ambilDaftarProduk(?string $cari = null): Collection
    {
        return static::query()
            ->when($cari !== null && trim($cari) !== '', function ($q) use ($cari) {
                $q->where('nama', 'like', '%'.trim($cari).'%');
            })
            ->orderByDesc('id_produk')
            ->get();
    }

    public static function ambilDataProduk(int $id): ?self
    {
        return static::query()->find($id);
    }

    public static function simpanProduk(array $data, ?self $existing = null): self
    {
        $produk = $existing ?? new self();
        $produk->fill($data);
        $produk->save();

        return $produk->fresh();
    }

    public function aktifkanProduk(): void
    {
        $this->status_ketersediaan = 'Aktif';
        $this->save();
    }

    public function nonaktifkanProduk(): void
    {
        $this->status_ketersediaan = 'Nonaktif';
        $this->save();
    }
}
