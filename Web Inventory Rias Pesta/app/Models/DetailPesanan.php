<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DetailPesanan extends Model
{
    protected $table = 'detail_pesanan';

    protected $primaryKey = 'id_detail';

    public $timestamps = false;

    protected $fillable = [
        'id_pesanan',
        'id_paket',
        'id_produk',
        'jenis_item',
        'nama_item',
        'harga_satuan',
        'jumlah',
        'subtotal',
    ];

    protected function casts(): array
    {
        return [
            'harga_satuan' => 'float',
            'jumlah' => 'integer',
            'subtotal' => 'float',
        ];
    }

    public function pesanan(): BelongsTo
    {
        return $this->belongsTo(Pesanan::class, 'id_pesanan', 'id_pesanan');
    }

    public function paket(): BelongsTo
    {
        return $this->belongsTo(Paket::class, 'id_paket', 'id_paket');
    }

    public function produk(): BelongsTo
    {
        return $this->belongsTo(Produk::class, 'id_produk', 'id_produk');
    }

    public static function simpanDetailPesanan(array $data): self
    {
        $hasPaket = isset($data['id_paket']) && $data['id_paket'] !== null;
        $hasProduk = isset($data['id_produk']) && $data['id_produk'] !== null;

        if ($hasPaket === $hasProduk) {
            throw new \InvalidArgumentException(
                'Detail pesanan harus memilih tepat satu item: id_paket atau id_produk (XOR).'
            );
        }

        return static::query()->create($data);
    }
}
