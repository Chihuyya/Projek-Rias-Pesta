<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\PembayaranService;
use App\Services\PemesananService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class PembayaranPublikController extends Controller
{
    public function __construct(
        private readonly PembayaranService $pembayaranService,
        private readonly PemesananService $pemesananService
    ) {
    }

    public function uploadBukti(Request $request): JsonResponse
    {
        $result = $this->pembayaranService->lanjutkanPembayaranDp(
            (string) $request->input('nomor_pesanan', ''),
            (string) $request->input('nomor_whatsapp', ''),
            (string) $request->input('jenis', ''),
            $request->file('file')
        );

        return response()->json($result['body'], $result['status']);
    }

    public function invoice(Request $request): JsonResponse
    {
        $result = $this->pemesananService->bukaInvoice(
            (string) $request->input('nomor_pesanan', ''),
            (string) $request->input('nomor_whatsapp', '')
        );

        return response()->json($result['body'], $result['status']);
    }

    public function invoicePdf(Request $request): Response|JsonResponse
    {
        $result = $this->pemesananService->unduhInvoice(
            (string) $request->input('nomor_pesanan', ''),
            (string) $request->input('nomor_whatsapp', '')
        );

        if ($result instanceof Response) {
            return $result;
        }

        return response()->json($result['body'], $result['status']);
    }
}
