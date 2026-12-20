<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class KategoriPaket extends Model
{
    protected $table = 'kategori_paket';

    protected $primaryKey = 'id_kategori_paket';

    public $timestamps = false;

    protected $fillable = ['nama'];

    public function pakets(): HasMany
    {
        return $this->hasMany(Paket::class, 'id_kategori_paket', 'id_kategori_paket');
    }
}
