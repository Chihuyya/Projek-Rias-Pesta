<?php

use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\LaporanController;
use App\Http\Controllers\Admin\PaketController;
use App\Http\Controllers\Admin\PembayaranController;
use App\Http\Controllers\Admin\PesananController;
use App\Http\Controllers\Admin\ProdukController;
use App\Http\Controllers\Admin\RekeningController;
use App\Http\Middleware\AdminAuthMiddleware;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return redirect('/admin');
});

Route::prefix('admin-api')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/login', [AuthController::class, 'login']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::post('/auth/lupa-password', [AuthController::class, 'lupaPassword']);
    Route::get('/auth/reset-password/{token}', [AuthController::class, 'cekTokenReset']);
    Route::post('/auth/reset-password', [AuthController::class, 'resetPassword']);

    Route::middleware(AdminAuthMiddleware::class)->group(function () {
        Route::get('/dashboard', [AuthController::class, 'dashboard']);

        Route::get('/produk', [ProdukController::class, 'index']);
        Route::get('/produk/{id}', [ProdukController::class, 'show'])->whereNumber('id');
        Route::post('/produk', [ProdukController::class, 'store']);
        Route::put('/produk/{id}', [ProdukController::class, 'update'])->whereNumber('id');
        Route::post('/produk/{id}', [ProdukController::class, 'update'])->whereNumber('id');
        Route::patch('/produk/{id}/aktifkan', [ProdukController::class, 'aktifkan'])->whereNumber('id');
        Route::patch('/produk/{id}/nonaktifkan', [ProdukController::class, 'nonaktifkan'])->whereNumber('id');

        Route::get('/paket', [PaketController::class, 'index']);
        Route::get('/paket/referensi', [PaketController::class, 'referensi']);
        Route::get('/paket/{id}', [PaketController::class, 'show'])->whereNumber('id');
        Route::post('/paket', [PaketController::class, 'store']);
        Route::put('/paket/{id}', [PaketController::class, 'update'])->whereNumber('id');
        Route::post('/paket/{id}', [PaketController::class, 'update'])->whereNumber('id');
        Route::patch('/paket/{id}/aktifkan', [PaketController::class, 'aktifkan'])->whereNumber('id');
        Route::patch('/paket/{id}/nonaktifkan', [PaketController::class, 'nonaktifkan'])->whereNumber('id');

        Route::get('/pesanan', [PesananController::class, 'index']);
        Route::get('/pesanan/{nomor}', [PesananController::class, 'show']);
        Route::patch('/pesanan/{nomor}/tanggal', [PesananController::class, 'isiTanggal']);
        Route::post('/pesanan/{nomor}/validasi', [PesananController::class, 'validasi']);
        Route::post('/pesanan/{nomor}/klarifikasi', [PesananController::class, 'klarifikasi']);
        Route::post('/pesanan/{nomor}/tolak', [PesananController::class, 'tolak']);
        Route::post('/pesanan/{nomor}/acara-selesai', [PesananController::class, 'acaraSelesai']);

        Route::get('/pembayaran', [PembayaranController::class, 'index']);
        Route::get('/pembayaran/{id}', [PembayaranController::class, 'show'])->whereNumber('id');
        Route::get('/pembayaran/{id}/bukti', [PembayaranController::class, 'bukti'])->whereNumber('id');
        Route::post('/pembayaran/{id}/setujui', [PembayaranController::class, 'setujui'])->whereNumber('id');
        Route::post('/pembayaran/{id}/tolak', [PembayaranController::class, 'tolak'])->whereNumber('id');

        Route::get('/laporan', [LaporanController::class, 'index']);
        Route::get('/laporan/pdf', [LaporanController::class, 'pdf']);

        Route::get('/rekening', [RekeningController::class, 'index']);
        Route::get('/rekening/{id}', [RekeningController::class, 'show'])->whereNumber('id');
        Route::post('/rekening', [RekeningController::class, 'store']);
        Route::put('/rekening/{id}', [RekeningController::class, 'update'])->whereNumber('id');
        Route::patch('/rekening/{id}/aktifkan', [RekeningController::class, 'aktifkan'])->whereNumber('id');
        Route::patch('/rekening/{id}/nonaktifkan', [RekeningController::class, 'nonaktifkan'])->whereNumber('id');
    });
});

$serveAdmin = function () {
    $indexPath = public_path('admin-assets/index.html');
    if (file_exists($indexPath)) {
        return response()->file($indexPath, ['Content-Type' => 'text/html; charset=UTF-8']);
    }

    abort(404, 'Panel admin belum di-build.');
};

Route::get('/admin', $serveAdmin);
Route::get('/admin/{any}', $serveAdmin)->where('any', '.*');
