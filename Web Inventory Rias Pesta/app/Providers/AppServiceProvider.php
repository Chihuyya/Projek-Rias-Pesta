<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        $tooManyResponse = fn () => response()->json([
            'error' => 'terlalu_banyak',
            'pesan' => 'Terlalu banyak percobaan, coba lagi nanti',
        ], 429);

        RateLimiter::for('customer-pesanan', function (Request $request) use ($tooManyResponse) {
            return Limit::perMinute(20)->by($request->ip())->response($tooManyResponse);
        });

        RateLimiter::for('customer-akses', function (Request $request) use ($tooManyResponse) {
            return Limit::perMinute(10)->by($request->ip())->response($tooManyResponse);
        });

        RateLimiter::for('customer-upload', function (Request $request) use ($tooManyResponse) {
            return Limit::perMinute(15)->by($request->ip())->response($tooManyResponse);
        });

        RateLimiter::for('customer-invoice', function (Request $request) use ($tooManyResponse) {
            return Limit::perMinute(20)->by($request->ip())->response($tooManyResponse);
        });
    }
}
