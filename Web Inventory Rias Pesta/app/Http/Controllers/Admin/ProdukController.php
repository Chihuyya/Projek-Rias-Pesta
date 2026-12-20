<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\ProdukPaketService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProdukController extends Controller
{
    public function __construct(private readonly ProdukPaketService $service)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $data = $this->service->bukaDaftarProduk($request->query('cari'));

        return response()->json(['data' => $data]);
    }

    public function show(int $id): JsonResponse
    {
        $produk = $this->service->bukaFormulirUbahProduk($id);
        if (! $produk) {
            return response()->json(['pesan' => 'Produk tidak ditemukan.'], 404);
        }

        return response()->json(['data' => $produk]);
    }

    public function store(Request $request): JsonResponse
    {
        $result = $this->service->simpanProduk($request->all(), $request->file('foto'));

        return $this->respond($result);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $result = $this->service->simpanProduk($request->all(), $request->file('foto'), $id);

        return $this->respond($result);
    }

    public function aktifkan(int $id): JsonResponse
    {
        return $this->respond($this->service->aktifkanProduk($id));
    }

    public function nonaktifkan(int $id): JsonResponse
    {
        return $this->respond($this->service->nonaktifkanProduk($id));
    }

    private function respond(array $result): JsonResponse
    {
        $status = $result['status'];
        unset($result['status']);

        return response()->json($result, $status);
    }
}
