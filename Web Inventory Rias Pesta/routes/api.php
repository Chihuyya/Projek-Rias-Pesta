<?php

use App\Http\Controllers\Api\KatalogController;
use App\Http\Controllers\Api\PembayaranPublikController;
use App\Http\Controllers\Api\PesananPublikController;
use Illuminate\Support\Facades\Route;

Route::get('/katalog', [KatalogController::class, 'index']);
Route::get('/paket/{id}', [KatalogController::class, 'showPaket'])->whereNumber('id');

Route::post('/pesanan', [PesananPublikController::class, 'store'])
    ->middleware('throttle:customer-pesanan');

Route::post('/pesanan/akses', [PesananPublikController::class, 'akses'])
    ->middleware('throttle:customer-akses');

Route::put('/pesanan/data-acara', [PesananPublikController::class, 'perbaikiDataAcara'])
    ->middleware('throttle:customer-pesanan');

Route::post('/pembayaran/bukti', [PembayaranPublikController::class, 'uploadBukti'])
    ->middleware('throttle:customer-upload');

Route::post('/invoice', [PembayaranPublikController::class, 'invoice'])
    ->middleware('throttle:customer-invoice');

Route::post('/invoice/pdf', [PembayaranPublikController::class, 'invoicePdf'])
    ->middleware('throttle:customer-invoice');
