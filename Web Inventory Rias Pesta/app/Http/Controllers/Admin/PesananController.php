<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\PemesananService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PesananController extends Controller
{
    public function __construct(private readonly PemesananService $service)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $data = $this->service->bukaDaftarPesanan(
            $request->query('status'),
            $request->query('cari')
        );

        return response()->json(['data' => $data]);
    }

    public function show(string $nomor): JsonResponse
    {
        $pesanan = $this->service->bukaDetailPesananAdmin($nomor);
        if (! $pesanan) {
            return response()->json(['pesan' => 'Pesanan tidak ditemukan.'], 404);
        }

        return response()->json(['data' => $pesanan]);
    }

    public function isiTanggal(Request $request, string $nomor): JsonResponse
    {
        return $this->respond($this->service->isiTanggalAcara(
            $nomor,
            (string) $request->input('tanggal_acara', '')
        ));
    }

    public function validasi(string $nomor): JsonResponse
    {
        return $this->respond($this->service->validasiPesanan($nomor));
    }

    public function klarifikasi(Request $request, string $nomor): JsonResponse
    {
        return $this->respond($this->service->tandaiPerluKlarifikasi(
            $nomor,
            (string) $request->input('alasan', '')
        ));
    }

    public function tolak(Request $request, string $nomor): JsonResponse
    {
        return $this->respond($this->service->tolakPesanan(
            $nomor,
            (string) $request->input('alasan', '')
        ));
    }

    public function acaraSelesai(string $nomor): JsonResponse
    {
        return $this->respond($this->service->tandaiAcaraSelesai($nomor));
    }

    private function respond(array $result): JsonResponse
    {
        $status = $result['status'];
        unset($result['status']);

        return response()->json($result, $status);
    }
}
