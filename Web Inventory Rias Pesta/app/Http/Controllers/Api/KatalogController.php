<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\ProdukPaketService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class KatalogController extends Controller
{
    public function __construct(private readonly ProdukPaketService $service)
    {
    }

    public function index(Request $request): JsonResponse
    {
        return response()->json($this->service->bukaKatalog($request->query('kategori')));
    }

    public function showPaket(int $id): JsonResponse
    {
        $paket = $this->service->bukaDetailPaketPublik($id);
        if (! $paket) {
            return response()->json([
                'error' => 'paket',
                'pesan' => 'Paket tidak ditemukan',
            ], 404);
        }

        return response()->json($paket);
    }
}
