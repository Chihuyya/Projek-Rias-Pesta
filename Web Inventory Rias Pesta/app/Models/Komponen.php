<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Komponen extends Model
{
    protected $table = 'komponen';

    protected $primaryKey = 'id_komponen';

    public $timestamps = false;

    protected $fillable = ['id_kategori_komponen', 'nama'];

    public function kategori(): BelongsTo
    {
        return $this->belongsTo(KategoriKomponen::class, 'id_kategori_komponen', 'id_kategori_komponen');
    }

    public static function ambilDaftarKomponen(): Collection
    {
        return static::query()
            ->with('kategori')
            ->orderBy('id_kategori_komponen')
            ->orderBy('nama')
            ->get();
    }
}
