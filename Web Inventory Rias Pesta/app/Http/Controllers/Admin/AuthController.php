<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Akun;
use App\Models\TokenReset;
use App\Services\AutentikasiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AuthController extends Controller
{
    public function __construct(private readonly AutentikasiService $autentikasiService)
    {
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json($this->autentikasiService->bukaHalamanLogin($request));
    }

    public function login(Request $request): JsonResponse
    {
        $result = $this->autentikasiService->login(
            $request,
            (string) $request->input('email', ''),
            (string) $request->input('kata_sandi', '')
        );

        $status = $result['status'];
        unset($result['status']);

        return response()->json($result, $status);
    }

    public function logout(Request $request): JsonResponse
    {
        $this->autentikasiService->logout($request);

        return response()->json(['ok' => true, 'pesan' => 'Berhasil keluar.']);
    }

    public function lupaPassword(Request $request): JsonResponse
    {
        $result = $this->autentikasiService->bukaLupaPassword(
            (string) $request->input('email', '')
        );

        $status = $result['status'];
        unset($result['status']);

        return response()->json($result, $status);
    }

    public function cekTokenReset(string $token): JsonResponse
    {
        $valid = TokenReset::periksaToken($token) !== null;

        if (! $valid) {
            return response()->json([
                'valid' => false,
                'pesan' => 'Permintaan reset password tidak dapat diproses. Silakan ulangi dari halaman Lupa Password.',
            ], 422);
        }

        return response()->json(['valid' => true]);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $result = $this->autentikasiService->validasiPassword(
            (string) $request->input('token', ''),
            (string) $request->input('kata_sandi_baru', ''),
            (string) $request->input('konfirmasi_kata_sandi', '')
        );

        $status = $result['status'];
        unset($result['status']);

        return response()->json($result, $status);
    }

    public function dashboard(Request $request): JsonResponse
    {
        /** @var Akun $akun */
        $akun = $request->attributes->get('admin_akun');

        $menungguValidasi = DB::table('pesanan')
            ->where('status_pesanan', 'Menunggu Validasi')
            ->count();

        $menungguVerifikasi = DB::table('pembayaran')
            ->join('pesanan', 'pesanan.id_pesanan', '=', 'pembayaran.id_pesanan')
            ->where('pembayaran.status_verifikasi', 'Menunggu Verifikasi')
            ->whereIn('pesanan.status_pesanan', ['Tervalidasi', 'DP Terbayar', 'Acara Selesai'])
            ->count();

        return response()->json([
            'admin' => [
                'id_akun' => $akun->id_akun,
                'nama' => $akun->nama,
                'email' => $akun->email,
            ],
            'menunggu_validasi' => $menungguValidasi,
            'menunggu_verifikasi' => $menungguVerifikasi,
        ]);
    }
}
