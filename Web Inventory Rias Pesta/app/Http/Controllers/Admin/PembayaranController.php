<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Pembayaran;
use App\Services\PembayaranService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class PembayaranController extends Controller
{
    public function __construct(private readonly PembayaranService $service)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $data = $this->service->bukaDaftarPembayaran($request->query('jenis'));

        return response()->json(['data' => $data]);
    }

    public function show(int $id): JsonResponse
    {
        $detail = $this->service->bukaRincianTagihan($id);
        if (! $detail) {
            return response()->json(['pesan' => 'Pembayaran tidak ditemukan.'], 404);
        }

        return response()->json(['data' => $detail]);
    }

    public function bukti(int $id): BinaryFileResponse|JsonResponse
    {
        $pembayaran = Pembayaran::query()->find($id);
        if (! $pembayaran || ! $pembayaran->bukti_transfer || ! Storage::disk('local')->exists($pembayaran->bukti_transfer)) {
            return response()->json(['pesan' => 'Bukti pembayaran tidak ditemukan.'], 404);
        }

        return response()->file(Storage::disk('local')->path($pembayaran->bukti_transfer));
    }

    public function setujui(Request $request, int $id): JsonResponse
    {
        $tanggal = (string) ($request->input('tanggal_pembayaran') ?: $request->input('tanggal_transfer', ''));

        return $this->respond($this->service->periksaStatusPembayaran($id, $tanggal));
    }

    public function tolak(Request $request, int $id): JsonResponse
    {
        return $this->respond($this->service->batalkanVerifikasi(
            $id,
            (string) $request->input('alasan', '')
        ));
    }

    private function respond(array $result): JsonResponse
    {
        $status = $result['status'];
        unset($result['status']);

        return response()->json($result, $status);
    }
}
