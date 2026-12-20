<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;

class Katalog
{
    /**
     * @return array{kategori: array<int, string>, paket: Collection<int, Paket>, produk: Collection<int, Produk>}
     */
    public static function ambilKatalog(): array
    {
        $kategoriPaket = KategoriPaket::query()
            ->orderBy('id_kategori_paket')
            ->pluck('nama')
            ->all();

        $kategori = array_values(array_unique(array_merge($kategoriPaket, ['Sewa Baju'])));

        $paket = Paket::query()
            ->with(['kategori', 'komponens'])
            ->orderBy('id_paket')
            ->get();

        $produk = Produk::query()
            ->orderBy('id_produk')
            ->get();

        return [
            'kategori' => $kategori,
            'paket' => $paket,
            'produk' => $produk,
        ];
    }

    /**
     * @return array{kategori: array<int, string>, paket: Collection<int, Paket>, produk: Collection<int, Produk>}
     */
    public static function ambilKatalogAktif(): array
    {
        $data = static::ambilKatalog();
        $data['paket'] = $data['paket']->where('status_ketersediaan', 'Aktif')->values();
        $data['produk'] = $data['produk']->where('status_ketersediaan', 'Aktif')->values();

        return $data;
    }

    public static function periksaKatalogAktif(): bool
    {
        return Paket::query()->where('status_ketersediaan', 'Aktif')->exists()
            || Produk::query()->where('status_ketersediaan', 'Aktif')->exists();
    }

    public static function ambilDetailKatalog(int $id): ?Paket
    {
        return Paket::query()
            ->with(['kategori', 'komponens.kategori'])
            ->find($id);
    }

    /**
     * @return array{paket: Collection<int, Paket>, produk: Collection<int, Produk>}
     */
    public static function ambilKatalogKategori(string $kategori): array
    {
        $paket = Paket::query()
            ->with(['kategori', 'komponens'])
            ->whereHas('kategori', fn ($q) => $q->where('nama', $kategori))
            ->orderBy('id_paket')
            ->get();

        $produk = Produk::query()
            ->where('kategori', $kategori)
            ->orderBy('id_produk')
            ->get();

        return [
            'paket' => $paket,
            'produk' => $produk,
        ];
    }
}
