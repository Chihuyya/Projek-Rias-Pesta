<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PaketKomponen extends Model
{
    protected $table = 'paket_komponen';

    public $timestamps = false;

    public $incrementing = false;

    protected $fillable = [
        'id_paket',
        'id_komponen',
        'jumlah',
        'keterangan',
    ];

    protected function casts(): array
    {
        return [
            'id_paket' => 'integer',
            'id_komponen' => 'integer',
            'jumlah' => 'integer',
        ];
    }

    public function paket(): BelongsTo
    {
        return $this->belongsTo(Paket::class, 'id_paket', 'id_paket');
    }

    public function komponen(): BelongsTo
    {
        return $this->belongsTo(Komponen::class, 'id_komponen', 'id_komponen');
    }
}
