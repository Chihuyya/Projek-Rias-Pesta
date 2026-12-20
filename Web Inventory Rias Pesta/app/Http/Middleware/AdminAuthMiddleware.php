<?php

namespace App\Http\Middleware;

use App\Services\AutentikasiService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminAuthMiddleware
{
    public function __construct(private readonly AutentikasiService $autentikasiService)
    {
    }

    public function handle(Request $request, Closure $next): Response
    {
        $akun = $this->autentikasiService->periksaStatusAutentikasi($request);

        if (! $akun) {
            return response()->json([
                'pesan' => 'Silakan login terlebih dahulu.',
            ], 401);
        }

        $request->attributes->set('admin_akun', $akun);

        return $next($request);
    }
}
