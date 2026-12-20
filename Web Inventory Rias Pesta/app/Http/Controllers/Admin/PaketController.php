<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\ProdukPaketService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaketController extends Controller
{
    public function __construct(private readonly ProdukPaketService $service)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $data = $this->service->bukaDaftarPaket(
            $request->query('cari'),
            $request->query('kategori')
        );

        return response()->json(['data' => $data]);
    }

    public function referensi(): JsonResponse
    {
        return response()->json($this->service->bukaFormulirPaket());
    }

    public function show(int $id): JsonResponse
    {
        $paket = $this->service->bukaFormulirUbahPaket($id);
        if (! $paket) {
            return response()->json(['pesan' => 'Paket tidak ditemukan.'], 404);
        }

        return response()->json(['data' => $paket]);
    }

    public function store(Request $request): JsonResponse
    {
        $payload = $this->parsePayload($request);
        $result = $this->service->simpanPaket($payload, $request->file('foto'));

        return $this->respond($result);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $payload = $this->parsePayload($request);
        $result = $this->service->simpanPaket($payload, $request->file('foto'), $id);

        return $this->respond($result);
    }

    public function aktifkan(int $id): JsonResponse
    {
        return $this->respond($this->service->aktifkanPaket($id));
    }

    public function nonaktifkan(int $id): JsonResponse
    {
        return $this->respond($this->service->nonaktifkanPaket($id));
    }

    private function parsePayload(Request $request): array
    {
        $payload = $request->all();
        if (isset($payload['isi']) && is_string($payload['isi'])) {
            $decoded = json_decode($payload['isi'], true);
            $payload['isi'] = is_array($decoded) ? $decoded : [];
        }

        return $payload;
    }

    private function respond(array $result): JsonResponse
    {
        $status = $result['status'];
        unset($result['status']);

        return response()->json($result, $status);
    }
}
