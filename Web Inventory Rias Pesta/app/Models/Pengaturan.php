<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Pengaturan extends Model
{
    protected $table = 'pengaturan';

    protected $primaryKey = 'kunci';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = ['kunci', 'nilai', 'keterangan'];

    public static function nilai(string $kunci, ?string $default = null): ?string
    {
        $val = static::query()->where('kunci', $kunci)->value('nilai');

        return $val !== null ? (string) $val : $default;
    }

    public static function nilaiInt(string $kunci, int $default = 0): int
    {
        $val = static::nilai($kunci);

        return $val !== null ? (int) $val : $default;
    }
}
