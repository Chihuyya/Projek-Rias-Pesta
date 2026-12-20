<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Invoice extends Model
{
    protected $table = 'invoice';

    protected $primaryKey = 'id_invoice';

    protected $fillable = [
        'id_pesanan',
        'nomor_invoice',
        'total_harga',
        'nominal_dp',
        'total_dibayar',
        'sisa_tagihan',
        'status_pembayaran',
    ];

    protected function casts(): array
    {
        return [
            'total_harga' => 'float',
            'nominal_dp' => 'float',
            'total_dibayar' => 'float',
            'sisa_tagihan' => 'float',
        ];
    }

    public function pesanan(): BelongsTo
    {
        return $this->belongsTo(Pesanan::class, 'id_pesanan', 'id_pesanan');
    }

    public static function ambilInvoice(int $idPesanan): ?self
    {
        return static::query()->where('id_pesanan', $idPesanan)->first();
    }

    public static function simpanInvoice(array $data): self
    {
        return static::query()->create($data);
    }

    public function perbaruiInformasiPembayaran(float $totalDibayar, float $sisaTagihan, string $statusPembayaran): void
    {
        $this->total_dibayar = $totalDibayar;
        $this->sisa_tagihan = $sisaTagihan;
        $this->status_pembayaran = $statusPembayaran;
        $this->save();
    }

    public function ubahStatusPembayaran(string $statusPembayaran): void
    {
        $this->status_pembayaran = $statusPembayaran;
        $this->save();
    }
}
