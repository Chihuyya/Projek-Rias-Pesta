<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

class TokenReset extends Model
{
    protected $table = 'token_reset';

    protected $primaryKey = 'id_token';

    public $timestamps = false;

    protected $fillable = [
        'id_akun',
        'token',
        'waktu_kedaluwarsa',
        'sudah_digunakan',
    ];

    protected function casts(): array
    {
        return [
            'waktu_kedaluwarsa' => 'datetime',
            'sudah_digunakan' => 'boolean',
        ];
    }

    public function akun(): BelongsTo
    {
        return $this->belongsTo(Akun::class, 'id_akun', 'id_akun');
    }

    public static function buatToken(Akun $akun, int $masaMenit): self
    {
        return static::query()->create([
            'id_akun' => $akun->id_akun,
            'token' => Str::random(64),
            'waktu_kedaluwarsa' => Carbon::now('Asia/Jakarta')->addMinutes($masaMenit),
            'sudah_digunakan' => false,
        ]);
    }

    public static function periksaToken(string $token): ?self
    {
        $record = static::query()->where('token', $token)->first();

        if (! $record) {
            return null;
        }

        if ($record->sudah_digunakan) {
            return null;
        }

        if ($record->waktu_kedaluwarsa->lessThanOrEqualTo(Carbon::now('Asia/Jakarta'))) {
            return null;
        }

        return $record;
    }

    public function tandaiTokenDigunakan(): void
    {
        $this->sudah_digunakan = true;
        $this->save();
    }
}
