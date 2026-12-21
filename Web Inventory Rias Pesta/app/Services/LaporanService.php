<?php

namespace App\Services;

use App\Models\Pembayaran;
use App\Models\Pesanan;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Response;
use Illuminate\Support\Carbon;

class LaporanService
{
    /**
     * @return array<int, array<string, mixed>>
     */
    public function susunRekapTransaksi(
        ?string $periodeMulai = null,
        ?string $periodeSelesai = null,
        ?string $statusPembayaran = null,
        ?string $statusPesanan = null
    ): array {
        $mulai = $periodeMulai ? trim($periodeMulai) : null;
        $selesai = $periodeSelesai ? trim($periodeSelesai) : null;
        $filterBayar = $statusPembayaran ? trim($statusPembayaran) : null;
        $filterPesanan = $statusPesanan ? trim($statusPesanan) : null;

        $query = Pesanan::query()
            ->with([
                'invoice',
                'pembayarans' => function ($q) {
                    $q->where('status_verifikasi', 'Terverifikasi')
                        ->whereNotNull('tanggal_pembayaran')
                        ->orderBy('tanggal_pembayaran');
                },
            ])
            ->whereHas('pembayarans', function ($q) use ($mulai, $selesai) {
                $q->where('status_verifikasi', 'Terverifikasi')
                    ->whereNotNull('tanggal_pembayaran');
                if ($mulai) {
                    $q->whereDate('tanggal_pembayaran', '>=', $mulai);
                }
                if ($selesai) {
                    $q->whereDate('tanggal_pembayaran', '<=', $selesai);
                }
            });

        if ($filterPesanan && $filterPesanan !== 'Semua') {
            $query->where('status_pesanan', $filterPesanan);
        }

        if ($filterBayar && $filterBayar !== 'Semua') {
            if ($filterBayar === 'Lunas') {
                $query->where('status_pelunasan', 'Lunas');
            } elseif ($filterBayar === 'Belum Lunas') {
                $query->where('status_pelunasan', '!=', 'Lunas');
            } else {
                $query->whereHas('invoice', fn ($iq) => $iq->where('status_pembayaran', $filterBayar));
            }
        }

        $orders = $query->orderBy('id_pesanan')->get();

        return $orders->map(function (Pesanan $p) {
            $dpVerified = (float) $p->pembayarans
                ->where('jenis_pembayaran', 'DP')
                ->sum('nominal');

            $pelunasanVerified = (float) $p->pembayarans
                ->where('jenis_pembayaran', 'Pelunasan')
                ->sum('nominal');

            $transaksi = $p->pembayarans->map(function (Pembayaran $pay) {
                $tgl = $pay->tanggal_pembayaran?->format('Y-m-d') ?? '';
                $tglLabel = $pay->tanggal_pembayaran
                    ? $pay->tanggal_pembayaran->locale('id')->translatedFormat('d M Y')
                    : '-';

                return [
                    'tanggal' => $tgl,
                    'jenis' => $pay->jenis_pembayaran,
                    'nominal' => (float) $pay->nominal,
                    'label' => "{$tglLabel} ({$pay->jenis_pembayaran})",
                ];
            })->values()->all();

            return [
                'nomorPesanan' => $p->nomor_pesanan,
                'customer' => $p->nama_customer,
                'tanggalAcara' => $p->tanggal_acara
                    ? $p->tanggal_acara->locale('id')->translatedFormat('d M Y')
                    : 'Belum pasti',
                'total' => (float) $p->total_biaya,
                'dp' => $dpVerified,
                'pelunasan' => $pelunasanVerified,
                'statusPembayaran' => $p->invoice?->status_pembayaran
                    ?? ($p->status_pelunasan === 'Lunas' ? 'Lunas' : 'Belum Lunas'),
                'statusPesanan' => $p->status_pesanan,
                'transaksi' => $transaksi,
            ];
        })->values()->all();
    }

    public function unduhLaporan(
        ?string $periodeMulai = null,
        ?string $periodeSelesai = null,
        ?string $statusPembayaran = null,
        ?string $statusPesanan = null
    ): Response {
        $rekap = $this->susunRekapTransaksi($periodeMulai, $periodeSelesai, $statusPembayaran, $statusPesanan);

        return $this->buatFilePdf($rekap, [
            'periode_mulai' => $periodeMulai,
            'periode_selesai' => $periodeSelesai,
            'status_pembayaran' => $statusPembayaran ?: 'Semua',
            'status_pesanan' => $statusPesanan ?: 'Semua',
        ]);
    }

    public function buatFilePdf(array $rekap, array $filters): Response
    {
        $dicetakPada = Carbon::now('Asia/Jakarta')->locale('id')->translatedFormat('d F Y H:i').' WIB';

        $pdf = Pdf::loadView('pdf.laporan_transaksi', [
            'rows' => $rekap,
            'filters' => $filters,
            'dicetakPada' => $dicetakPada,
        ])->setPaper('a4', 'landscape');

        return $pdf->download($this->buatNamaFilePdf($filters));
    }

    private function buatNamaFilePdf(array $filters): string
    {
        $mulaiRaw = ! empty($filters['periode_mulai']) ? trim((string) $filters['periode_mulai']) : null;
        $selesaiRaw = ! empty($filters['periode_selesai']) ? trim((string) $filters['periode_selesai']) : null;

        try {
            if ($mulaiRaw && $selesaiRaw) {
                $m = Carbon::parse($mulaiRaw)->locale('id');
                $s = Carbon::parse($selesaiRaw)->locale('id');
                if ($m->format('Y-m') === $s->format('Y-m')) {
                    return "Laporan_Transaksi_{$m->translatedFormat('F')}_{$m->format('Y')}.pdf";
                }
                if ($m->format('Y') === $s->format('Y')) {
                    return "Laporan_Transaksi_{$m->translatedFormat('F')}_{$s->translatedFormat('F')}_{$s->format('Y')}.pdf";
                }

                return "Laporan_Transaksi_{$m->translatedFormat('F')}_{$m->format('Y')}_{$s->translatedFormat('F')}_{$s->format('Y')}.pdf";
            }

            if ($mulaiRaw) {
                $m = Carbon::parse($mulaiRaw)->locale('id');

                return "Laporan_Transaksi_Mulai_{$m->translatedFormat('F')}_{$m->format('Y')}.pdf";
            }

            if ($selesaiRaw) {
                $s = Carbon::parse($selesaiRaw)->locale('id');

                return "Laporan_Transaksi_Sampai_{$s->translatedFormat('F')}_{$s->format('Y')}.pdf";
            }
        } catch (\Throwable) {
            // Gunakan nama cadangan bila format tanggal tidak dapat diparsing.
        }

        return 'Laporan_Transaksi_Semua_Periode.pdf';
    }
}
