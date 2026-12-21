<?php

namespace App\Services;

use App\Models\DetailPesanan;
use App\Models\Invoice;
use App\Models\Pembayaran;
use App\Models\Pengaturan;
use App\Models\Pesanan;
use App\Models\RekeningTujuan;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class PembayaranService
{
    public function __construct(private readonly PemesananService $pemesananService)
    {
    }

    public function bukaInstruksiPembayaran(Pesanan $pesanan): ?array
    {
        if (! $this->pemesananService->bolehUnggahDp($pesanan) && ! $this->pemesananService->bolehUnggahPelunasan($pesanan)) {
            return null;
        }

        $rekening = RekeningTujuan::ambilRekeningAktif();
        if (! $rekening) {
            return null;
        }

        return [
            'bank' => $rekening->nama_bank,
            'nomor_rekening' => $rekening->nomor_rekening,
            'atas_nama' => $rekening->nama_pemilik,
        ];
    }

    public function periksaSyaratPelunasan(Pesanan $pesanan): bool
    {
        return $this->pemesananService->bolehUnggahPelunasan($pesanan);
    }

    /**
     * @return array{ok: bool, error?: string, pesan?: string, format?: string, size_kb?: int}
     */
    public function periksaBerkas(?UploadedFile $file): array
    {
        if (! $file || ! $file->isValid()) {
            return [
                'ok' => false,
                'error' => 'file',
                'pesan' => 'Berkas bukti transfer wajib diunggah',
            ];
        }

        $maksMb = Pengaturan::nilaiInt('maks_ukuran_bukti_mb', 5);
        $maksBytes = $maksMb * 1024 * 1024;

        if ($file->getSize() > $maksBytes) {
            return [
                'ok' => false,
                'error' => 'file',
                'pesan' => "Ukuran file melebihi {$maksMb} MB",
            ];
        }

        $mime = (string) $file->getMimeType();
        $allowedMimes = [
            'image/jpeg' => 'JPG',
            'image/png' => 'PNG',
            'application/pdf' => 'PDF',
        ];

        if (! array_key_exists($mime, $allowedMimes)) {
            return [
                'ok' => false,
                'error' => 'file',
                'pesan' => 'Format harus JPG, JPEG, PNG, atau PDF',
            ];
        }

        $ext = strtoupper((string) $file->getClientOriginalExtension());
        $format = in_array($ext, ['JPG', 'JPEG', 'PNG', 'PDF'], true)
            ? $ext
            : $allowedMimes[$mime];

        return [
            'ok' => true,
            'format' => $format,
            'size_kb' => max(1, (int) ceil($file->getSize() / 1024)),
        ];
    }

    /**
     * @return array{ok: bool, status: int, body: array<string, mixed>}
     */
    public function unggahBuktiPembayaran(
        string $nomorPesanan,
        string $nomorWhatsapp,
        string $jenis,
        ?UploadedFile $file
    ): array {
        $nomor = trim($nomorPesanan);
        $wa = trim($nomorWhatsapp);
        $jenisNorm = trim($jenis);

        if ($nomor === '') {
            return ['ok' => false, 'status' => 422, 'body' => ['error' => 'nomor_pesanan', 'pesan' => 'Nomor pesanan wajib diisi']];
        }
        if ($wa === '') {
            return ['ok' => false, 'status' => 422, 'body' => ['error' => 'nomor_whatsapp', 'pesan' => 'Nomor WhatsApp wajib diisi']];
        }
        if (! in_array($jenisNorm, ['DP', 'Pelunasan'], true)) {
            return ['ok' => false, 'status' => 422, 'body' => ['error' => 'jenis', 'pesan' => 'Jenis pembayaran harus DP atau Pelunasan']];
        }

        $pesanan = Pesanan::cocokkanDataAkses($nomor, $wa);
        if (! $pesanan) {
            return ['ok' => false, 'status' => 403, 'body' => ['error' => 'akses', 'pesan' => 'Data akses tidak sesuai']];
        }

        if ($jenisNorm === 'DP' && ! $this->pemesananService->bolehUnggahDp($pesanan)) {
            return ['ok' => false, 'status' => 409, 'body' => ['error' => 'status', 'pesan' => 'DP belum dapat dibayar']];
        }

        if ($jenisNorm === 'Pelunasan' && ! $this->periksaSyaratPelunasan($pesanan)) {
            return ['ok' => false, 'status' => 409, 'body' => ['error' => 'status', 'pesan' => 'Pelunasan belum dapat dibayar']];
        }

        $berkas = $this->periksaBerkas($file);
        if (! $berkas['ok']) {
            if ($jenisNorm === 'DP') {
                $this->pertahankanStatusDp($pesanan);
            } else {
                $this->pertahankanStatusPelunasan($pesanan);
            }

            return ['ok' => false, 'status' => 422, 'body' => ['error' => 'file', 'pesan' => $berkas['pesan']]];
        }

        $ext = strtolower($file->guessExtension() ?: $file->getClientOriginalExtension() ?: 'bin');
        $storedPath = 'private/bukti_transfer/'.Str::random(40).'.'.$ext;

        try {
            Storage::disk('local')->put($storedPath, file_get_contents($file->getRealPath()));

            DB::transaction(function () use ($pesanan, $jenisNorm, $storedPath, $berkas): void {
                $nominal = $jenisNorm === 'DP'
                    ? (float) $pesanan->nominal_dp
                    : (float) $pesanan->sisa_tagihan;

                Pembayaran::simpanBukti([
                    'id_pesanan' => $pesanan->id_pesanan,
                    'jenis_pembayaran' => $jenisNorm,
                    'nominal' => $nominal,
                    'bukti_transfer' => $storedPath,
                    'format_bukti' => $berkas['format'],
                    'ukuran_bukti_kb' => $berkas['size_kb'],
                    'tanggal_pembayaran' => null,
                    'status_verifikasi' => 'Menunggu Verifikasi',
                    'alasan_penolakan' => null,
                ]);

                if ($jenisNorm === 'DP') {
                    $pesanan->ubahStatusDp('Menunggu Verifikasi');
                } else {
                    $pesanan->ubahStatusPelunasan('Menunggu Verifikasi');
                }
            });

            return [
                'ok' => true,
                'status' => 201,
                'body' => ['status' => 'Menunggu Verifikasi'],
            ];
        } catch (\Throwable) {
            if (Storage::disk('local')->exists($storedPath)) {
                Storage::disk('local')->delete($storedPath);
            }
            if ($jenisNorm === 'DP') {
                $this->pertahankanStatusDp($pesanan);
            } else {
                $this->pertahankanStatusPelunasan($pesanan);
            }

            return [
                'ok' => false,
                'status' => 500,
                'body' => ['error' => 'server', 'pesan' => 'Gagal menyimpan bukti pembayaran. Silakan coba lagi.'],
            ];
        }
    }

    public function bukaDaftarPembayaran(?string $jenis = null): array
    {
        $rows = Pembayaran::query()
            ->with(['pesanan.details', 'pesanan.invoice'])
            ->when($jenis !== null && in_array($jenis, ['DP', 'Pelunasan'], true), fn ($q) => $q->where('jenis_pembayaran', $jenis))
            ->orderByDesc('id_pembayaran')
            ->get();

        return $rows->map(fn (Pembayaran $p) => $this->formatPembayaranAdmin($p))->values()->all();
    }

    public function bukaRincianTagihan(int $id): ?array
    {
        $pembayaran = Pembayaran::cariDataPembayaran($id);

        return $pembayaran ? $this->formatPembayaranAdmin($pembayaran) : null;
    }

    /**
     * Setujui pembayaran DP atau Pelunasan dalam satu transaksi (UC-09 & UC-10).
     */
    public function periksaStatusPembayaran(int $id, string $tanggalPembayaran): array
    {
        $pembayaran = Pembayaran::cariDataPembayaran($id);
        if (! $pembayaran) {
            return ['ok' => false, 'status' => 404, 'pesan' => 'Pembayaran tidak ditemukan.'];
        }

        $pesanan = $pembayaran->pesanan;
        if (! $this->pesananSudahDivalidasi($pesanan)) {
            return $this->batalkanVerifikasi();
        }

        if ($pembayaran->status_verifikasi !== 'Menunggu Verifikasi') {
            return ['ok' => false, 'status' => 409, 'pesan' => 'Pembayaran ini sudah diverifikasi sebelumnya.'];
        }

        $validator = Validator::make(
            ['tanggal_pembayaran' => $tanggalPembayaran],
            ['tanggal_pembayaran' => ['required', 'date_format:Y-m-d']],
            [
                'tanggal_pembayaran.required' => 'Tanggal pembayaran wajib diisi',
                'tanggal_pembayaran.date_format' => 'Format tanggal pembayaran tidak valid',
            ]
        );

        if ($validator->fails()) {
            return [
                'ok' => false,
                'status' => 422,
                'pesan' => $validator->errors()->first(),
                'errors' => ['tanggal_pembayaran' => $validator->errors()->first()],
            ];
        }

        try {
            DB::transaction(function () use ($pembayaran, $pesanan, $tanggalPembayaran): void {
                $pembayaran->alasan_penolakan = null;
                $pembayaran->catatTanggalPembayaran($tanggalPembayaran);
                $pembayaran->ubahStatusVerifikasi('Terverifikasi');

                $invoice = Invoice::ambilInvoice($pesanan->id_pesanan);

                if ($pembayaran->jenis_pembayaran === 'DP') {
                    $pesanan->ubahStatusDp('Terverifikasi');
                    $pesanan->ubahStatusPesanan('DP Terbayar');
                    if ($invoice) {
                        $invoice->perbaruiInformasiPembayaran(
                            (float) $invoice->total_dibayar + (float) $pembayaran->nominal,
                            (float) $invoice->sisa_tagihan,
                            'DP Terverifikasi'
                        );
                    }
                } else {
                    $pesanan->ubahStatusPelunasan('Lunas');
                    $pesanan->sisa_tagihan = 0;
                    $pesanan->save();
                    if ($invoice) {
                        $invoice->perbaruiInformasiPembayaran(
                            (float) $invoice->total_harga,
                            0,
                            'Lunas'
                        );
                    }
                }
            });

            return [
                'ok' => true,
                'status' => 200,
                'pesan' => "Pembayaran {$pembayaran->jenis_pembayaran} telah diverifikasi",
                'data' => $this->formatPembayaranAdmin($pembayaran->fresh(['pesanan.details', 'pesanan.invoice'])),
            ];
        } catch (\Throwable) {
            return [
                'ok' => false,
                'status' => 500,
                'pesan' => 'Gagal menyimpan data. Data sebelumnya dipertahankan. Silakan coba lagi.',
            ];
        }
    }

    /**
     * Tolak pembayaran DP atau Pelunasan (UC-09 EF-1 & UC-10 EF-1). Tidak mengubah invoice.
     */
    public function tolakVerifikasi(int $id, string $alasan): array
    {
        $pembayaran = Pembayaran::cariDataPembayaran($id);
        if (! $pembayaran) {
            return ['ok' => false, 'status' => 404, 'pesan' => 'Pembayaran tidak ditemukan.'];
        }

        $pesanan = $pembayaran->pesanan;
        if (! $this->pesananSudahDivalidasi($pesanan)) {
            return $this->batalkanVerifikasi();
        }

        if ($pembayaran->status_verifikasi !== 'Menunggu Verifikasi') {
            return ['ok' => false, 'status' => 409, 'pesan' => 'Pembayaran ini sudah diproses sebelumnya.'];
        }

        $alasanTrim = trim($alasan);
        if ($alasanTrim === '') {
            return [
                'ok' => false,
                'status' => 422,
                'pesan' => 'Alasan penolakan wajib diisi',
                'errors' => ['alasan' => 'Alasan penolakan wajib diisi'],
            ];
        }

        try {
            DB::transaction(function () use ($pembayaran, $pesanan, $alasanTrim): void {
                $pembayaran->simpanAlasanPenolakan($alasanTrim);

                if ($pembayaran->jenis_pembayaran === 'DP') {
                    $pesanan->ubahStatusDp('Ditolak');
                } else {
                    $pesanan->ubahStatusPelunasan('Ditolak');
                }
            });

            return [
                'ok' => true,
                'status' => 200,
                'pesan' => "Pembayaran {$pembayaran->jenis_pembayaran} telah ditolak",
                'data' => $this->formatPembayaranAdmin($pembayaran->fresh(['pesanan.details', 'pesanan.invoice'])),
            ];
        } catch (\Throwable) {
            return [
                'ok' => false,
                'status' => 500,
                'pesan' => 'Gagal menyimpan data. Data sebelumnya dipertahankan. Silakan coba lagi.',
            ];
        }
    }

    public function pertahankanStatusDp(Pesanan $pesanan): void
    {
        $pesanan->pertahankanStatusDp();
    }

    /**
     * Sesuai Class Diagram (Sistem) & SD UC-09 EF-2: membatalkan proses verifikasi
     * apabila pesanan belum divalidasi (invoice belum tersedia).
     *
     * @return array{ok: false, status: int, pesan: string}
     */
    public function batalkanVerifikasi(): array
    {
        return [
            'ok' => false,
            'status' => 409,
            'pesan' => 'Pesanan harus divalidasi terlebih dahulu',
        ];
    }

    public function pertahankanStatusPelunasan(Pesanan $pesanan): void
    {
        $pesanan->pertahankanStatusPelunasan();
    }

    private function pesananSudahDivalidasi(Pesanan $pesanan): bool
    {
        return in_array($pesanan->status_pesanan, ['Tervalidasi', 'DP Terbayar', 'Acara Selesai'], true);
    }

    private function formatPembayaranAdmin(Pembayaran $p): array
    {
        $pesanan = $p->pesanan;
        $anggahanUlang = Pembayaran::query()
            ->where('id_pesanan', $p->id_pesanan)
            ->where('jenis_pembayaran', $p->jenis_pembayaran)
            ->where('id_pembayaran', '<', $p->id_pembayaran)
            ->exists();

        return [
            'id' => (string) $p->id_pembayaran,
            'id_pembayaran' => $p->id_pembayaran,
            'nomorPesanan' => $pesanan->nomor_pesanan,
            'customer' => $pesanan->nama_customer,
            'jenis' => $p->jenis_pembayaran,
            'nominal' => (float) $p->nominal,
            'tanggalUnggah' => $p->created_at?->timezone('Asia/Jakarta')->format('d M Y, H:i'),
            'tanggalTransfer' => $p->tanggal_pembayaran?->format('Y-m-d') ?? '',
            'tanggalPembayaran' => $p->tanggal_pembayaran?->format('Y-m-d') ?? '',
            'status' => $p->status_verifikasi,
            'bukti' => ! empty($p->bukti_transfer),
            'formatBukti' => $p->format_bukti,
            'buktiUrl' => $p->bukti_transfer ? "/admin-api/pembayaran/{$p->id_pembayaran}/bukti" : null,
            'unggahanUlang' => $anggahanUlang,
            'pesananTervalidasi' => $this->pesananSudahDivalidasi($pesanan),
            'alasan' => $p->alasan_penolakan,
            'pesanan' => [
                'nomor' => $pesanan->nomor_pesanan,
                'customer' => $pesanan->nama_customer,
                'total' => (float) $pesanan->total_biaya,
                'sisa' => (float) $pesanan->sisa_tagihan,
                'statusPesanan' => $pesanan->status_pesanan,
                'paket' => $pesanan->details->map(fn (DetailPesanan $d) => $d->nama_item)->implode(', '),
            ],
        ];
    }
}
