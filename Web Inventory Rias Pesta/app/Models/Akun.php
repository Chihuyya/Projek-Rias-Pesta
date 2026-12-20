<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Hash;

class Akun extends Model
{
    protected $table = 'akun';

    protected $primaryKey = 'id_akun';

    public $timestamps = false;

    protected $fillable = [
        'nama',
        'email',
        'kata_sandi_hash',
        'jumlah_percobaan_gagal',
        'batas_akses_sampai',
    ];

    protected $hidden = [
        'kata_sandi_hash',
    ];

    protected function casts(): array
    {
        return [
            'jumlah_percobaan_gagal' => 'integer',
            'batas_akses_sampai' => 'datetime',
        ];
    }

    public function tokenResets(): HasMany
    {
        return $this->hasMany(TokenReset::class, 'id_akun', 'id_akun');
    }

    public static function periksaEmail(string $email): ?self
    {
        return static::query()->where('email', trim($email))->first();
    }

    public function validasiAkun(string $kataSandi): bool
    {
        return Hash::check($kataSandi, $this->kata_sandi_hash);
    }

    public function tambahPercobaanGagal(): int
    {
        $this->jumlah_percobaan_gagal = ($this->jumlah_percobaan_gagal ?? 0) + 1;
        $this->save();

        return $this->jumlah_percobaan_gagal;
    }

    public function batasiAksesLogin(int $durasiMenit): void
    {
        $this->batas_akses_sampai = Carbon::now('Asia/Jakarta')->addMinutes($durasiMenit);
        $this->save();
    }

    public function resetPercobaanGagal(): void
    {
        $this->jumlah_percobaan_gagal = 0;
        $this->batas_akses_sampai = null;
        $this->save();
    }

    public function simpanPasswordHash(string $passwordBaru): void
    {
        $this->kata_sandi_hash = Hash::make($passwordBaru);
        $this->save();
    }
}
