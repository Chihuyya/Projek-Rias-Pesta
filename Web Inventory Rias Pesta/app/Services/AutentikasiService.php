<?php

namespace App\Services;

use App\Mail\ResetPasswordMail;
use App\Models\Akun;
use App\Models\Pengaturan;
use App\Models\TokenReset;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

class AutentikasiService
{
    public const SESSION_KEY = 'admin_id';

    public function bukaHalamanLogin(Request $request): array
    {
        $akun = $this->periksaStatusAutentikasi($request);

        return [
            'authenticated' => $akun !== null,
            'admin' => $akun ? [
                'id_akun' => $akun->id_akun,
                'nama' => $akun->nama,
                'email' => $akun->email,
            ] : null,
        ];
    }

    public function periksaStatusAutentikasi(Request $request): ?Akun
    {
        $idAkun = $request->session()->get(self::SESSION_KEY);
        if (! $idAkun) {
            return null;
        }

        return Akun::query()->find($idAkun);
    }

    /**
     * @return array<string, string>
     */
    public function periksaKelengkapanData(array $data): array
    {
        $errors = [];
        $email = trim((string) ($data['email'] ?? ''));
        $kataSandi = (string) ($data['kata_sandi'] ?? '');

        if ($email === '') {
            $errors['email'] = 'Email wajib diisi';
        } elseif (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $errors['email'] = 'Format email tidak valid';
        }

        if ($kataSandi === '') {
            $errors['kata_sandi'] = 'Kata sandi wajib diisi';
        }

        return $errors;
    }

    public function periksaPembatasanLogin(Akun $akun): bool
    {
        if (! $akun->batas_akses_sampai) {
            return false;
        }

        return $akun->batas_akses_sampai->greaterThan(Carbon::now('Asia/Jakarta'));
    }

    /**
     * @return array{ok: bool, status: int, pesan?: string, errors?: array<string, string>, admin?: array<string, mixed>}
     */
    public function login(Request $request, string $email, string $kataSandi): array
    {
        $errors = $this->periksaKelengkapanData([
            'email' => $email,
            'kata_sandi' => $kataSandi,
        ]);

        if ($errors !== []) {
            return [
                'ok' => false,
                'status' => 422,
                'pesan' => 'Lengkapi kolom yang wajib diisi.',
                'errors' => $errors,
            ];
        }

        $akun = Akun::periksaEmail($email);

        if (! $akun) {
            return [
                'ok' => false,
                'status' => 401,
                'pesan' => 'Email atau kata sandi salah',
            ];
        }

        $durasiBlokir = Pengaturan::nilaiInt('durasi_blokir_menit', 15);

        if ($this->periksaPembatasanLogin($akun)) {
            return [
                'ok' => false,
                'status' => 429,
                'pesan' => "Terlalu banyak percobaan login gagal. Coba lagi setelah {$durasiBlokir} menit.",
            ];
        }

        if (! $akun->validasiAkun($kataSandi)) {
            $gagal = $akun->tambahPercobaanGagal();
            $maksGagal = Pengaturan::nilaiInt('maks_login_gagal', 5);

            if ($gagal >= $maksGagal) {
                $akun->batasiAksesLogin($durasiBlokir);

                return [
                    'ok' => false,
                    'status' => 429,
                    'pesan' => "Terlalu banyak percobaan login gagal. Coba lagi setelah {$durasiBlokir} menit.",
                ];
            }

            return [
                'ok' => false,
                'status' => 401,
                'pesan' => 'Email atau kata sandi salah',
            ];
        }

        $akun->resetPercobaanGagal();
        $request->session()->regenerate();
        $request->session()->put(self::SESSION_KEY, $akun->id_akun);

        return [
            'ok' => true,
            'status' => 200,
            'admin' => [
                'id_akun' => $akun->id_akun,
                'nama' => $akun->nama,
                'email' => $akun->email,
            ],
        ];
    }

    public function logout(Request $request): void
    {
        $request->session()->forget(self::SESSION_KEY);
        $request->session()->invalidate();
        $request->session()->regenerateToken();
    }

    /**
     * @return array{ok: bool, status: int, pesan: string}
     */
    public function bukaLupaPassword(string $email): array
    {
        $email = trim($email);
        if ($email === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return [
                'ok' => false,
                'status' => 422,
                'pesan' => 'Email wajib diisi dengan format yang benar.',
            ];
        }

        $akun = Akun::periksaEmail($email);
        if (! $akun) {
            return [
                'ok' => false,
                'status' => 422,
                'pesan' => 'Permintaan reset password tidak dapat diproses. Silakan ulangi dari halaman Lupa Password.',
            ];
        }

        $masaMenit = Pengaturan::nilaiInt('masa_token_reset_menit', 30);
        $tokenReset = TokenReset::buatToken($akun, $masaMenit);

        Mail::to($akun->email)->send(new ResetPasswordMail($akun, $tokenReset, $masaMenit));

        return [
            'ok' => true,
            'status' => 200,
            'pesan' => "Tautan reset telah dikirim ke email Anda. Tautan berlaku {$masaMenit} menit.",
        ];
    }

    /**
     * @return array{ok: bool, status: int, pesan: string, errors?: array<string, string>}
     */
    public function validasiPassword(string $token, string $kataSandiBaru, string $konfirmasiKataSandi): array
    {
        $tokenRecord = TokenReset::periksaToken($token);
        if (! $tokenRecord) {
            $this->pertahankanPassword();

            return [
                'ok' => false,
                'status' => 422,
                'pesan' => 'Permintaan reset password tidak dapat diproses. Silakan ulangi dari halaman Lupa Password.',
            ];
        }

        $errors = [];
        if ($kataSandiBaru === '') {
            $errors['kata_sandi_baru'] = 'Kata sandi baru wajib diisi';
        }
        if ($konfirmasiKataSandi === '' || $kataSandiBaru !== $konfirmasiKataSandi) {
            $errors['konfirmasi_kata_sandi'] = 'Konfirmasi kata sandi harus sama';
        }

        if ($errors !== []) {
            $this->pertahankanPassword();

            return [
                'ok' => false,
                'status' => 422,
                'pesan' => 'Periksa kembali kata sandi yang dimasukkan.',
                'errors' => $errors,
            ];
        }

        DB::transaction(function () use ($tokenRecord, $kataSandiBaru): void {
            $tokenRecord->akun->simpanPasswordHash($kataSandiBaru);
            $tokenRecord->akun->resetPercobaanGagal();
            $tokenRecord->tandaiTokenDigunakan();
        });

        return [
            'ok' => true,
            'status' => 200,
            'pesan' => 'Password berhasil diubah',
        ];
    }

    public function pertahankanPassword(): void
    {
        // Eksplisit mempertahankan kata sandi lama ketika token atau input tidak valid (UC-05 EF-3).
    }
}
