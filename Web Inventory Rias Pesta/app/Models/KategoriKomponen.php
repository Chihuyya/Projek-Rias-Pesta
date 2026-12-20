<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class KategoriKomponen extends Model
{
    protected $table = 'kategori_komponen';

    protected $primaryKey = 'id_kategori_komponen';

    public $timestamps = false;

    protected $fillable = ['nama'];

    public function komponens(): HasMany
    {
        return $this->hasMany(Komponen::class, 'id_kategori_komponen', 'id_kategori_komponen');
    }
}
