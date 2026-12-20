<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\LaporanService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class LaporanController extends Controller
{
    public function __construct(private readonly LaporanService $service)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $rows = $this->service->susunRekapTransaksi(
            $request->query('periode_mulai'),
            $request->query('periode_selesai'),
            $request->query('status_pembayaran'),
            $request->query('status_pesanan')
        );

        return response()->json(['data' => $rows]);
    }

    public function pdf(Request $request): Response
    {
        return $this->service->unduhLaporan(
            $request->query('periode_mulai'),
            $request->query('periode_selesai'),
            $request->query('status_pembayaran'),
            $request->query('status_pesanan')
        );
    }
}
