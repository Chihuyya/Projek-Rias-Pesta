<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\PemesananService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PesananPublikController extends Controller
{
    public function __construct(private readonly PemesananService $service)
    {
    }

    public function store(Request $request): JsonResponse
    {
        $result = $this->service->lanjutkanPemesanan($request->all());

        return response()->json($result['body'], $result['status']);
    }

    public function akses(Request $request): JsonResponse
    {
        $result = $this->service->bukaRincianPesanan(
            (string) $request->input('nomor_pesanan', ''),
            (string) $request->input('nomor_whatsapp', '')
        );

        return response()->json($result['body'], $result['status']);
    }

    public function perbaikiDataAcara(Request $request): JsonResponse
    {
        $result = $this->service->perbaikiDataAcara($request->all());

        return response()->json($result['body'], $result['status']);
    }
}
