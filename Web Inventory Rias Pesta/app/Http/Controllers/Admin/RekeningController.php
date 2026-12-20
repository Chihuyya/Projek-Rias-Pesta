<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\RekeningService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RekeningController extends Controller
{
    public function __construct(private readonly RekeningService $service)
    {
    }

    public function index(Request $request): JsonResponse
    {
        return response()->json([
            'data' => $this->service->bukaDaftarRekening($request->query('cari')),
        ]);
    }

    public function show(int $id): JsonResponse
    {
        $rekening = $this->service->bukaFormulirUbahRekening($id);
        if (! $rekening) {
            return response()->json(['pesan' => 'Rekening tidak ditemukan.'], 404);
        }

        return response()->json(['data' => $rekening]);
    }

    public function store(Request $request): JsonResponse
    {
        return $this->respond($this->service->simpanRekening($request->all()));
    }

    public function update(Request $request, int $id): JsonResponse
    {
        return $this->respond($this->service->simpanRekening($request->all(), $id));
    }

    public function aktifkan(int $id): JsonResponse
    {
        return $this->respond($this->service->aktifkanRekening($id));
    }

    public function nonaktifkan(int $id): JsonResponse
    {
        return $this->respond($this->service->nonaktifkanRekening($id));
    }

    private function respond(array $result): JsonResponse
    {
        $status = $result['status'];
        unset($result['status']);

        return response()->json($result, $status);
    }
}
