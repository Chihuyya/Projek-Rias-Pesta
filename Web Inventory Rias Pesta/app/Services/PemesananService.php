<?php

namespace App\Services;

use App\Models\DetailPesanan;
use App\Models\Invoice;
use App\Models\Paket;
use App\Models\Pengaturan;
use App\Models\Pesanan;
use App\Models\Produk;
use App\Models\RekeningTujuan;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Response;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class PemesananService
{
    /**
     * @return array{ok: bool, error?: string, pesan?: string, data?: array<string, mixed>, items?: array<int, array<string, mixed>>}
     */
    public function validasiDataAcara(array $data): array
    {
        $tanggalBelumPasti = filter_var($data['tanggal_belum_pasti'] ?? false, FILTER_VALIDATE_BOOLEAN);

        $waRaw = (string) ($data['nomor_whatsapp'] ?? '');
        $waNormalized = Pesanan::normalisasiWhatsApp($waRaw);

        $normalizedItems = collect($data['items'] ?? [])->map(function ($item) {
            if (! is_array($item)) {
                return $item;
            }
            $item['jumlah'] = $item['jumlah'] ?? $item['qty'] ?? null;

            return $item;
        })->all();

        $input = [
            'nama' => trim((string) ($data['nama'] ?? '')),
            'nomor_whatsapp' => $waNormalized,
            'tanggal_belum_pasti' => $tanggalBelumPasti,
            'tanggal_acara' => $tanggalBelumPasti ? null : ($data['tanggal_acara'] ?? null),
            'lokasi_acara' => trim((string) ($data['lokasi_acara'] ?? '')),
            'kebutuhan_acara' => trim((string) ($data['kebutuhan_acara'] ?? '')),
            'items' => $normalizedItems,
        ];

        $rules = [
            'nama' => ['required', 'string', 'max:100'],
            'nomor_whatsapp' => ['required', 'regex:/^08[0-9]{8,11}$/'],
            'tanggal_acara' => $tanggalBelumPasti ? ['nullable'] : ['required', 'date_format:Y-m-d'],
            'lokasi_acara' => ['required', 'string', 'max:255'],
            'kebutuhan_acara' => ['required', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.tipe' => ['required', 'in:paket,produk'],
            'items.*.id' => ['required', 'integer', 'min:1'],
            'items.*.jumlah' => ['required', 'integer', 'min:1'],
        ];

        $messages = [
            'nama.required' => 'Nama wajib diisi',
            'nomor_whatsapp.required' => 'Nomor WhatsApp wajib diisi',
            'nomor_whatsapp.regex' => 'Format nomor WhatsApp harus 08xxxxxxxxxx',
            'tanggal_acara.required' => 'Tanggal acara wajib diisi',
            'tanggal_acara.date_format' => 'Format tanggal acara tidak valid (YYYY-MM-DD)',
            'lokasi_acara.required' => 'Lokasi acara wajib diisi',
            'kebutuhan_acara.required' => 'Kebutuhan acara wajib diisi',
            'items.required' => 'Keranjang pesanan tidak boleh kosong',
            'items.min' => 'Keranjang pesanan tidak boleh kosong',
            'items.*.tipe.in' => 'Tipe item tidak valid',
            'items.*.id.integer' => 'ID item tidak valid',
            'items.*.jumlah.required' => 'Jumlah item wajib diisi',
            'items.*.jumlah.min' => 'Jumlah item minimal 1',
        ];

        $validator = Validator::make($input, $rules, $messages);
        if ($validator->fails()) {
            $firstKey = $validator->errors()->keys()[0];
            $field = str_starts_with($firstKey, 'items') ? 'items' : $firstKey;

            return [
                'ok' => false,
                'error' => $field,
                'pesan' => $validator->errors()->first(),
            ];
        }

        // Validasi item ada dan aktif, serta ambil harga terkini dari server
        $resolvedItems = [];
        foreach ($input['items'] as $item) {
            $jumlah = (int) $item['jumlah'];
            if ($item['tipe'] === 'paket') {
                $paket = Paket::query()->find((int) $item['id']);
                if (! $paket || $paket->status_ketersediaan !== 'Aktif') {
                    return [
                        'ok' => false,
                        'error' => 'items',
                        'pesan' => 'Paket yang dipilih tidak tersedia untuk dipesan',
                    ];
                }
                $harga = (float) $paket->harga;
                $resolvedItems[] = [
                    'id_paket' => $paket->id_paket,
                    'id_produk' => null,
                    'jenis_item' => 'Paket',
                    'nama_item' => $paket->nama,
                    'harga_satuan' => $harga,
                    'jumlah' => $jumlah,
                    'subtotal' => $harga * $jumlah,
                ];
            } else {
                $produk = Produk::query()->find((int) $item['id']);
                if (! $produk || $produk->status_ketersediaan !== 'Aktif') {
                    return [
                        'ok' => false,
                        'error' => 'items',
                        'pesan' => 'Produk yang dipilih tidak tersedia untuk dipesan',
                    ];
                }
                $harga = (float) $produk->harga;
                $resolvedItems[] = [
                    'id_paket' => null,
                    'id_produk' => $produk->id_produk,
                    'jenis_item' => 'Produk',
                    'nama_item' => $produk->nama,
                    'harga_satuan' => $harga,
                    'jumlah' => $jumlah,
                    'subtotal' => $harga * $jumlah,
                ];
            }
        }

        return [
            'ok' => true,
            'data' => $input,
            'items' => $resolvedItems,
        ];
    }

    public function hitungTotalHarga(array $resolvedItems): float
    {
        return (float) collect($resolvedItems)->sum('subtotal');
    }

    /**
     * @return array{total_biaya: float, nominal_dp: float, sisa_tagihan: float}
     */
    public function hitungTotalBiaya(array $resolvedItems): array
    {
        $totalBiaya = $this->hitungTotalHarga($resolvedItems);
        $persentaseDp = Pengaturan::nilaiInt('persentase_dp', 50);
        $nominalDp = (float) round($totalBiaya * $persentaseDp / 100);
        $sisaTagihan = (float) ($totalBiaya - $nominalDp);

        return [
            'total_biaya' => $totalBiaya,
            'nominal_dp' => $nominalDp,
            'sisa_tagihan' => $sisaTagihan,
        ];
    }

    public function tandaiTanggalBelumPasti(): string
    {
        return 'Menunggu Konfirmasi Tanggal';
    }

    /**
     * @return array{ok: bool, status: int, body: array<string, mixed>}
     */
    public function lanjutkanPemesanan(array $data): array
    {
        $kodeReferensi = isset($data['kode_referensi']) && trim((string) $data['kode_referensi']) !== ''
            ? trim((string) $data['kode_referensi'])
            : null;

        if ($kodeReferensi !== null) {
            $existing = Pesanan::query()->where('kode_referensi_webads', $kodeReferensi)->first();
            if ($existing) {
                return [
                    'ok' => true,
                    'status' => 200,
                    'body' => $this->formatCreateResponse($existing),
                ];
            }
        }

        $validation = $this->validasiDataAcara($data);
        if (! $validation['ok']) {
            return [
                'ok' => false,
                'status' => 422,
                'body' => [
                    'error' => $validation['error'],
                    'pesan' => $validation['pesan'],
                ],
            ];
        }

        $input = $validation['data'];
        $resolvedItems = $validation['items'];
        $biaya = $this->hitungTotalBiaya($resolvedItems);
        $statusAwal = $input['tanggal_belum_pasti']
            ? $this->tandaiTanggalBelumPasti()
            : 'Menunggu Validasi';

        try {
            $pesanan = DB::transaction(function () use ($kodeReferensi, $input, $resolvedItems, $biaya, $statusAwal) {
                if ($kodeReferensi !== null) {
                    $existing = Pesanan::query()->where('kode_referensi_webads', $kodeReferensi)->first();
                    if ($existing) {
                        return $existing;
                    }
                }

                $nomorPesanan = $this->generateNomorPesanan();

                $pesanan = Pesanan::simpanPesanan([
                    'kode_referensi_webads' => $kodeReferensi,
                    'nomor_pesanan' => $nomorPesanan,
                    'nama_customer' => $input['nama'],
                    'nomor_whatsapp' => $input['nomor_whatsapp'],
                    'tanggal_acara' => $input['tanggal_acara'],
                    'lokasi_acara' => $input['lokasi_acara'],
                    'kebutuhan_acara' => $input['kebutuhan_acara'],
                    'total_biaya' => $biaya['total_biaya'],
                    'nominal_dp' => $biaya['nominal_dp'],
                    'sisa_tagihan' => $biaya['sisa_tagihan'],
                    'status_pesanan' => $statusAwal,
                    'status_dp' => 'Belum Dapat Dibayar',
                    'status_pelunasan' => 'Belum Lunas',
                    'alasan_status' => null,
                ]);

                foreach ($resolvedItems as $item) {
                    DetailPesanan::simpanDetailPesanan([
                        'id_pesanan' => $pesanan->id_pesanan,
                        'id_paket' => $item['id_paket'],
                        'id_produk' => $item['id_produk'],
                        'jenis_item' => $item['jenis_item'],
                        'nama_item' => $item['nama_item'],
                        'harga_satuan' => $item['harga_satuan'],
                        'jumlah' => $item['jumlah'],
                        'subtotal' => $item['subtotal'],
                    ]);
                }

                return $pesanan;
            });

            return [
                'ok' => true,
                'status' => 201,
                'body' => $this->formatCreateResponse($pesanan),
            ];
        } catch (\Throwable) {
            return [
                'ok' => false,
                'status' => 500,
                'body' => [
                    'error' => 'server',
                    'pesan' => 'Layanan sedang bermasalah, coba lagi nanti',
                ],
            ];
        }
    }

    /**
     * @return array{ok: bool, status: int, body: array<string, mixed>}
     */
    public function bukaRincianPesanan(string $nomorPesanan, string $nomorWhatsapp): array
    {
        $nomor = trim($nomorPesanan);
        $wa = trim($nomorWhatsapp);

        if ($nomor === '') {
            return [
                'ok' => false,
                'status' => 422,
                'body' => ['error' => 'nomor_pesanan', 'pesan' => 'Nomor pesanan wajib diisi'],
            ];
        }

        if ($wa === '') {
            return [
                'ok' => false,
                'status' => 422,
                'body' => ['error' => 'nomor_whatsapp', 'pesan' => 'Nomor WhatsApp wajib diisi'],
            ];
        }

        $pesanan = Pesanan::cocokkanDataAkses($nomor, $wa);
        if (! $pesanan) {
            return [
                'ok' => false,
                'status' => 403,
                'body' => ['error' => 'akses', 'pesan' => 'Data akses tidak sesuai'],
            ];
        }

        $dapatUnggahDp = $this->bolehUnggahDp($pesanan);
        $dapatUnggahPelunasan = $this->bolehUnggahPelunasan($pesanan);

        $instruksi = null;
        $rekeningList = [];
        if ($dapatUnggahDp || $dapatUnggahPelunasan) {
            $aktif = RekeningTujuan::ambilSemuaRekeningAktif();
            $rekeningList = $aktif->map(fn (RekeningTujuan $r) => [
                'bank' => $r->nama_bank,
                'nama_bank' => $r->nama_bank,
                'nomor_rekening' => $r->nomor_rekening,
                'atas_nama' => $r->nama_pemilik,
                'nama_pemilik' => $r->nama_pemilik,
            ])->values()->all();

            if ($rekeningList !== []) {
                $instruksi = [
                    'bank' => $rekeningList[0]['nama_bank'],
                    'nomor_rekening' => $rekeningList[0]['nomor_rekening'],
                    'atas_nama' => $rekeningList[0]['nama_pemilik'],
                ];
            }
        }

        $pembayaranDitolak = $pesanan->pembayarans
            ->where('status_verifikasi', 'Ditolak')
            ->sortByDesc('id_pembayaran')
            ->first();

        return [
            'ok' => true,
            'status' => 200,
            'body' => [
                'nomor_pesanan' => $pesanan->nomor_pesanan,
                'nama' => $pesanan->nama_customer,
                'tanggal_acara' => $pesanan->tanggal_acara?->format('Y-m-d'),
                'tanggal_belum_pasti' => $pesanan->tanggal_acara === null,
                'lokasi_acara' => $pesanan->lokasi_acara,
                'kebutuhan_acara' => $pesanan->kebutuhan_acara,
                'items' => $pesanan->details->map(fn (DetailPesanan $d) => [
                    'nama' => $d->nama_item,
                    'jenis_item' => $d->jenis_item,
                    'jumlah' => $d->jumlah,
                    'qty' => $d->jumlah,
                    'harga_satuan' => (float) $d->harga_satuan,
                    'subtotal' => (float) $d->subtotal,
                ])->values()->all(),
                'status_pesanan' => $pesanan->status_pesanan,
                'status_dp' => $pesanan->status_dp,
                'status_pelunasan' => $pesanan->status_pelunasan,
                'total_biaya' => (float) $pesanan->total_biaya,
                'nominal_dp' => (float) $pesanan->nominal_dp,
                'sisa_tagihan' => (float) $pesanan->sisa_tagihan,
                'alasan_status' => $pesanan->alasan_status,
                'alasan_penolakan' => $pembayaranDitolak?->alasan_penolakan,
                'instruksi_pembayaran' => $instruksi,
                'rekening_tujuan' => $rekeningList,
                'dapat_unggah_dp' => $dapatUnggahDp,
                'dapat_unggah_pelunasan' => $dapatUnggahPelunasan,
            ],
        ];
    }

    /**
     * Sesuai Gambar 3.2 (Alur Sistem Baru): Customer dapat memperbaiki data acara
     * ketika pesanan berstatus "Perlu Klarifikasi".
     *
     * @return array{ok: bool, status: int, body: array<string, mixed>}
     */
    public function perbaikiDataAcara(array $data): array
    {
        $nomor = trim((string) ($data['nomor_pesanan'] ?? ''));
        $wa = trim((string) ($data['nomor_whatsapp'] ?? ''));

        if ($nomor === '' || $wa === '') {
            return [
                'ok' => false,
                'status' => 422,
                'body' => ['error' => 'akses', 'pesan' => 'Nomor pesanan dan nomor WhatsApp wajib diisi'],
            ];
        }

        $pesanan = Pesanan::cocokkanDataAkses($nomor, $wa);
        if (! $pesanan) {
            return [
                'ok' => false,
                'status' => 403,
                'body' => ['error' => 'akses', 'pesan' => 'Data akses tidak sesuai'],
            ];
        }

        if ($pesanan->status_pesanan !== 'Perlu Klarifikasi') {
            return [
                'ok' => false,
                'status' => 409,
                'body' => ['error' => 'status', 'pesan' => 'Data acara hanya dapat diperbaiki saat status pesanan Perlu Klarifikasi'],
            ];
        }

        $tanggalBelumPasti = filter_var($data['tanggal_belum_pasti'] ?? false, FILTER_VALIDATE_BOOLEAN);
        $hariIni = Carbon::now('Asia/Jakarta')->format('Y-m-d');

        $input = [
            'tanggal_acara' => $tanggalBelumPasti ? null : ($data['tanggal_acara'] ?? null),
            'lokasi_acara' => trim((string) ($data['lokasi_acara'] ?? '')),
            'kebutuhan_acara' => trim((string) ($data['kebutuhan_acara'] ?? '')),
        ];

        $validator = Validator::make(
            $input,
            [
                'tanggal_acara' => $tanggalBelumPasti ? ['nullable'] : ['required', 'date_format:Y-m-d', "after_or_equal:{$hariIni}"],
                'lokasi_acara' => ['required', 'string', 'max:255'],
                'kebutuhan_acara' => ['required', 'string'],
            ],
            [
                'tanggal_acara.required' => 'Tanggal acara wajib diisi',
                'tanggal_acara.date_format' => 'Format tanggal acara tidak valid (YYYY-MM-DD)',
                'tanggal_acara.after_or_equal' => 'Tanggal acara tidak boleh sebelum hari ini',
                'lokasi_acara.required' => 'Lokasi acara wajib diisi',
                'kebutuhan_acara.required' => 'Kebutuhan acara wajib diisi',
            ]
        );

        if ($validator->fails()) {
            return [
                'ok' => false,
                'status' => 422,
                'body' => [
                    'error' => $validator->errors()->keys()[0],
                    'pesan' => $validator->errors()->first(),
                ],
            ];
        }

        try {
            $statusBaru = $tanggalBelumPasti
                ? $this->tandaiTanggalBelumPasti()
                : 'Menunggu Validasi';

            $pesanan->tanggal_acara = $input['tanggal_acara'];
            $pesanan->lokasi_acara = $input['lokasi_acara'];
            $pesanan->kebutuhan_acara = $input['kebutuhan_acara'];
            $pesanan->status_pesanan = $statusBaru;
            $pesanan->alasan_status = null;
            $pesanan->save();

            return $this->bukaRincianPesanan($nomor, $wa);
        } catch (\Throwable) {
            return [
                'ok' => false,
                'status' => 500,
                'body' => ['error' => 'server', 'pesan' => 'Gagal menyimpan perbaikan data acara. Silakan coba lagi.'],
            ];
        }
    }

    public function bolehUnggahDp(Pesanan $pesanan): bool
    {
        return $pesanan->status_pesanan === 'Tervalidasi'
            && in_array($pesanan->status_dp, ['Menunggu Pembayaran DP', 'Ditolak'], true);
    }

    public function bolehUnggahPelunasan(Pesanan $pesanan): bool
    {
        return $pesanan->status_dp === 'Terverifikasi'
            && $pesanan->status_pesanan === 'Acara Selesai'
            && (float) $pesanan->sisa_tagihan > 0
            && in_array($pesanan->status_pelunasan, ['Belum Lunas', 'Ditolak'], true);
    }

    public function periksaStatusPesanan(Pesanan $pesanan): string
    {
        return $pesanan->ambilStatusPesanan();
    }

    public function pertahankanStatusPesanan(Pesanan $pesanan): void
    {
        // Eksplisit mempertahankan status pesanan saat gagal simpan / konfirmasi tanggal.
    }

    public function bukaDaftarPesanan(?string $status = null, ?string $cari = null): array
    {
        return Pesanan::ambilDaftarPesanan($status, $cari)
            ->map(fn (Pesanan $p) => $this->formatPesananAdmin($p))
            ->values()
            ->all();
    }

    public function bukaDetailPesananAdmin(string $nomor): ?array
    {
        $pesanan = Pesanan::cariDataPesanan($nomor);

        return $pesanan ? $this->formatPesananAdmin($pesanan) : null;
    }

    /**
     * Tambahan yang disetujui (K1): pengisian tanggal acara oleh Administrator khusus status Menunggu Konfirmasi Tanggal.
     */
    public function isiTanggalAcara(string $nomor, string $tanggalAcara): array
    {
        $pesanan = Pesanan::cariDataPesanan($nomor);
        if (! $pesanan) {
            return ['ok' => false, 'status' => 404, 'pesan' => 'Pesanan tidak ditemukan.'];
        }

        if ($pesanan->status_pesanan !== 'Menunggu Konfirmasi Tanggal') {
            return ['ok' => false, 'status' => 409, 'pesan' => 'Tanggal acara hanya dapat diisi untuk status Menunggu Konfirmasi Tanggal.'];
        }

        $validator = Validator::make(
            ['tanggal_acara' => $tanggalAcara],
            ['tanggal_acara' => ['required', 'date_format:Y-m-d']],
            [
                'tanggal_acara.required' => 'Tanggal acara wajib diisi.',
                'tanggal_acara.date_format' => 'Format tanggal acara tidak valid.',
            ]
        );

        if ($validator->fails()) {
            return ['ok' => false, 'status' => 422, 'pesan' => $validator->errors()->first()];
        }

        try {
            $pesanan->tanggal_acara = $tanggalAcara;
            $pesanan->save();

            return [
                'ok' => true,
                'status' => 200,
                'pesan' => 'Tanggal acara berhasil disimpan.',
                'data' => $this->formatPesananAdmin($pesanan->fresh(['details', 'invoice', 'pembayarans'])),
            ];
        } catch (\Throwable) {
            return [
                'ok' => false,
                'status' => 500,
                'pesan' => 'Gagal menyimpan data. Data sebelumnya dipertahankan. Silakan coba lagi.',
            ];
        }
    }

    public function validasiPesanan(string $nomor): array
    {
        $pesanan = Pesanan::cariDataPesanan($nomor);
        if (! $pesanan) {
            return ['ok' => false, 'status' => 404, 'pesan' => 'Pesanan tidak ditemukan.'];
        }

        $boleh = in_array($pesanan->status_pesanan, ['Menunggu Validasi', 'Perlu Klarifikasi'], true)
            || ($pesanan->status_pesanan === 'Menunggu Konfirmasi Tanggal' && $pesanan->tanggal_acara !== null);

        if (! $boleh) {
            return [
                'ok' => false,
                'status' => 409,
                'pesan' => $pesanan->status_pesanan === 'Menunggu Konfirmasi Tanggal'
                    ? 'Tanggal acara harus diisi sebelum memvalidasi pesanan.'
                    : 'Pesanan tidak berada pada status yang dapat divalidasi.',
            ];
        }

        try {
            DB::transaction(function () use ($pesanan): void {
                $pesanan->alasan_status = null;
                $pesanan->ubahStatusPesanan('Tervalidasi');
                $pesanan->ubahStatusDp('Menunggu Pembayaran DP');
                $this->buatInvoice($pesanan);
            });

            return [
                'ok' => true,
                'status' => 200,
                'pesan' => 'Pesanan berhasil divalidasi dan invoice telah diterbitkan.',
                'data' => $this->formatPesananAdmin($pesanan->fresh(['details', 'invoice', 'pembayarans'])),
            ];
        } catch (\Throwable) {
            $this->pertahankanStatusPesanan($pesanan);

            return [
                'ok' => false,
                'status' => 500,
                'pesan' => 'Gagal menyimpan data. Data sebelumnya dipertahankan. Silakan coba lagi.',
            ];
        }
    }

    public function tandaiPerluKlarifikasi(string $nomor, string $alasan): array
    {
        return $this->ubahStatusDenganAlasan($nomor, 'Perlu Klarifikasi', $alasan, 'Pesanan ditandai perlu klarifikasi.');
    }

    public function tolakPesanan(string $nomor, string $alasan): array
    {
        return $this->ubahStatusDenganAlasan($nomor, 'Ditolak', $alasan, 'Pesanan telah ditolak.');
    }

    public function tandaiAcaraSelesai(string $nomor): array
    {
        $pesanan = Pesanan::cariDataPesanan($nomor);
        if (! $pesanan) {
            return ['ok' => false, 'status' => 404, 'pesan' => 'Pesanan tidak ditemukan.'];
        }

        if ($pesanan->status_pesanan !== 'DP Terbayar') {
            return ['ok' => false, 'status' => 409, 'pesan' => 'Hanya pesanan dengan status DP Terbayar yang dapat ditandai Acara Selesai.'];
        }

        try {
            $pesanan->ubahStatusPesanan('Acara Selesai');

            return [
                'ok' => true,
                'status' => 200,
                'pesan' => 'Pesanan ditandai acara selesai.',
                'data' => $this->formatPesananAdmin($pesanan->fresh(['details', 'invoice', 'pembayarans'])),
            ];
        } catch (\Throwable) {
            return [
                'ok' => false,
                'status' => 500,
                'pesan' => 'Gagal menyimpan data. Data sebelumnya dipertahankan. Silakan coba lagi.',
            ];
        }
    }

    private function ubahStatusDenganAlasan(string $nomor, string $statusBaru, string $alasan, string $pesanSukses): array
    {
        $pesanan = Pesanan::cariDataPesanan($nomor);
        if (! $pesanan) {
            return ['ok' => false, 'status' => 404, 'pesan' => 'Pesanan tidak ditemukan.'];
        }

        if (! in_array($pesanan->status_pesanan, ['Menunggu Validasi', 'Perlu Klarifikasi'], true)) {
            return ['ok' => false, 'status' => 409, 'pesan' => 'Aksi tidak tersedia untuk status pesanan saat ini.'];
        }

        $alasanTrim = trim($alasan);
        if ($alasanTrim === '') {
            return [
                'ok' => false,
                'status' => 422,
                'pesan' => 'Alasan wajib diisi',
                'errors' => ['alasan' => 'Alasan wajib diisi'],
            ];
        }

        try {
            $pesanan->simpanStatusDanAlasan($statusBaru, $alasanTrim);

            return [
                'ok' => true,
                'status' => 200,
                'pesan' => $pesanSukses,
                'data' => $this->formatPesananAdmin($pesanan->fresh(['details', 'invoice', 'pembayarans'])),
            ];
        } catch (\Throwable) {
            $this->pertahankanStatusPesanan($pesanan);

            return [
                'ok' => false,
                'status' => 500,
                'pesan' => 'Gagal menyimpan data. Data sebelumnya dipertahankan. Silakan coba lagi.',
            ];
        }
    }

    private function formatPesananAdmin(Pesanan $p): array
    {
        $rekeningList = RekeningTujuan::ambilSemuaRekeningAktif()
            ->map(fn (RekeningTujuan $r) => "{$r->nama_bank} {$r->nomor_rekening} a.n. {$r->nama_pemilik}")
            ->implode(' / ');
        $pelunasanTerbaru = $p->pembayarans
            ->where('jenis_pembayaran', 'Pelunasan')
            ->sortByDesc('id_pembayaran')
            ->first();

        return [
            'id_pesanan' => $p->id_pesanan,
            'nomor' => $p->nomor_pesanan,
            'customer' => $p->nama_customer,
            'whatsapp' => $p->nomor_whatsapp,
            'tanggal' => $p->tanggal_acara?->format('Y-m-d'),
            'tanggal_tampil' => $p->tanggal_acara
                ? $p->tanggal_acara->locale('id')->translatedFormat('d F Y')
                : null,
            'lokasi' => $p->lokasi_acara,
            'kebutuhan' => $p->kebutuhan_acara,
            'total' => (float) $p->total_biaya,
            'nominal_dp' => (float) $p->nominal_dp,
            'sisa_tagihan' => (float) $p->sisa_tagihan,
            'statusPesanan' => $p->status_pesanan,
            'statusDp' => $p->status_dp,
            'statusPelunasan' => $p->status_pelunasan,
            'alasan' => $p->alasan_status,
            'items' => $p->details->map(fn (DetailPesanan $d) => [
                'nama' => $d->nama_item,
                'jenis_item' => $d->jenis_item,
                'jumlah' => $d->jumlah,
                'qty' => $d->jumlah,
                'harga_satuan' => (float) $d->harga_satuan,
                'subtotal' => (float) $d->subtotal,
            ])->values()->all(),
            'invoice' => $p->invoice ? [
                'nomor' => $p->invoice->nomor_invoice,
                'status' => $p->invoice->status_pembayaran,
                'totalDibayar' => (float) $p->invoice->total_dibayar,
                'sisa' => (float) $p->invoice->sisa_tagihan,
            ] : null,
            'rekening' => $rekeningList !== '' ? $rekeningList : null,
            'id_pembayaran_pelunasan' => $pelunasanTerbaru?->id_pembayaran,
        ];
    }

    /**
     * @return array{ok: bool, status: int, body: array<string, mixed>}
     */
    public function bukaInvoice(string $nomorPesanan, string $nomorWhatsapp): array
    {
        $nomor = trim($nomorPesanan);
        $wa = trim($nomorWhatsapp);

        if ($nomor === '') {
            return ['ok' => false, 'status' => 422, 'body' => ['error' => 'nomor_pesanan', 'pesan' => 'Nomor pesanan wajib diisi']];
        }
        if ($wa === '') {
            return ['ok' => false, 'status' => 422, 'body' => ['error' => 'nomor_whatsapp', 'pesan' => 'Nomor WhatsApp wajib diisi']];
        }

        $pesanan = Pesanan::cocokkanDataAkses($nomor, $wa);
        if (! $pesanan) {
            return ['ok' => false, 'status' => 403, 'body' => ['error' => 'akses', 'pesan' => 'Data akses tidak sesuai']];
        }

        $invoice = $pesanan->invoice;
        if (! $invoice) {
            return ['ok' => false, 'status' => 409, 'body' => ['error' => 'invoice', 'pesan' => 'Invoice belum diterbitkan']];
        }

        return [
            'ok' => true,
            'status' => 200,
            'body' => [
                'nomor_invoice' => $invoice->nomor_invoice,
                'nomor_pesanan' => $pesanan->nomor_pesanan,
                'nama' => $pesanan->nama_customer,
                'items' => $pesanan->details->map(fn (DetailPesanan $d) => [
                    'nama' => $d->nama_item,
                    'jenis_item' => $d->jenis_item,
                    'jumlah' => $d->jumlah,
                    'qty' => $d->jumlah,
                    'harga_satuan' => (float) $d->harga_satuan,
                    'subtotal' => (float) $d->subtotal,
                ])->values()->all(),
                'total_harga' => (float) $invoice->total_harga,
                'nominal_dp' => (float) $invoice->nominal_dp,
                'total_dibayar' => (float) $invoice->total_dibayar,
                'sisa_tagihan' => (float) $invoice->sisa_tagihan,
                'status_pembayaran' => $invoice->status_pembayaran,
            ],
        ];
    }

    public function unduhInvoice(string $nomorPesanan, string $nomorWhatsapp): Response|array
    {
        $check = $this->bukaInvoice($nomorPesanan, $nomorWhatsapp);
        if (! $check['ok']) {
            return $check;
        }

        $pesanan = Pesanan::cocokkanDataAkses($nomorPesanan, $nomorWhatsapp);
        $invoice = $pesanan->invoice;

        $pdf = Pdf::loadView('pdf.invoice', [
            'pesanan' => $pesanan,
            'invoice' => $invoice,
        ])->setPaper('a4', 'portrait');

        return $pdf->download("Invoice_{$invoice->nomor_invoice}.pdf");
    }

    public function buatInvoice(Pesanan $pesanan): Invoice
    {
        return Invoice::simpanInvoice([
            'id_pesanan' => $pesanan->id_pesanan,
            'nomor_invoice' => 'INV-'.$pesanan->nomor_pesanan,
            'total_harga' => (float) $pesanan->total_biaya,
            'nominal_dp' => (float) $pesanan->nominal_dp,
            'total_dibayar' => 0,
            'sisa_tagihan' => (float) $pesanan->sisa_tagihan,
            'status_pembayaran' => 'Menunggu Pembayaran DP',
        ]);
    }

    private function generateNomorPesanan(): string
    {
        $tahun = Carbon::now('Asia/Jakarta')->format('Y');
        $prefix = "RP-{$tahun}-";

        $last = Pesanan::query()
            ->where('nomor_pesanan', 'like', $prefix.'%')
            ->orderByDesc('nomor_pesanan')
            ->lockForUpdate()
            ->value('nomor_pesanan');

        $nextNum = 1;
        if (is_string($last) && preg_match('/^RP-\d{4}-(\d+)$/', $last, $m)) {
            $nextNum = ((int) $m[1]) + 1;
        }

        return $prefix.str_pad((string) $nextNum, 3, '0', STR_PAD_LEFT);
    }

    private function formatCreateResponse(Pesanan $pesanan): array
    {
        return [
            'nomor_pesanan' => $pesanan->nomor_pesanan,
            'status_pesanan' => $pesanan->status_pesanan,
            'total_biaya' => (float) $pesanan->total_biaya,
            'nominal_dp' => (float) $pesanan->nominal_dp,
            'sisa_tagihan' => (float) $pesanan->sisa_tagihan,
        ];
    }
}
