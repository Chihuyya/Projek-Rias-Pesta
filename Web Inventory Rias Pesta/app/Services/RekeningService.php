<?php

namespace App\Services;

use App\Models\RekeningTujuan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class RekeningService
{
    public function bukaDaftarRekening(?string $cari = null): array
    {
        return RekeningTujuan::ambilDaftarRekening($cari)
            ->map(fn (RekeningTujuan $r) => $this->formatRekening($r))
            ->values()
            ->all();
    }

    public function bukaFormulirRekening(): array
    {
        return [
            'status_options' => ['Aktif', 'Nonaktif'],
        ];
    }

    public function bukaFormulirUbahRekening(int $id): ?array
    {
        $rekening = RekeningTujuan::ambilDataRekening($id);

        return $rekening ? $this->formatRekening($rekening) : null;
    }

    /**
     * @return array{ok: bool, data?: array<string, mixed>, errors?: array<string, string>}
     */
    public function validasiDataRekening(array $data): array
    {
        $validator = Validator::make(
            [
                'nama_bank' => trim((string) ($data['nama_bank'] ?? '')),
                'nomor_rekening' => trim((string) ($data['nomor_rekening'] ?? '')),
                'nama_pemilik' => trim((string) ($data['nama_pemilik'] ?? '')),
                'status_ketersediaan' => $data['status_ketersediaan'] ?? 'Aktif',
            ],
            [
                'nama_bank' => ['required', 'string', 'max:50'],
                'nomor_rekening' => ['required', 'string', 'max:30', 'regex:/^[0-9\- ]{6,30}$/'],
                'nama_pemilik' => ['required', 'string', 'max:100'],
                'status_ketersediaan' => ['required', Rule::in(['Aktif', 'Nonaktif'])],
            ],
            [
                'nama_bank.required' => 'Nama bank wajib diisi',
                'nomor_rekening.required' => 'Nomor rekening wajib diisi',
                'nomor_rekening.regex' => 'Format nomor rekening hanya boleh angka, spasi, atau tanda hubung (minimal 6 karakter)',
                'nama_pemilik.required' => 'Nama pemilik rekening wajib diisi',
                'status_ketersediaan.required' => 'Status ketersediaan wajib dipilih',
                'status_ketersediaan.in' => 'Status ketersediaan harus Aktif atau Nonaktif',
            ]
        );

        if ($validator->fails()) {
            return [
                'ok' => false,
                'errors' => collect($validator->errors()->messages())
                    ->map(fn ($msgs) => $msgs[0])
                    ->all(),
            ];
        }

        return [
            'ok' => true,
            'data' => $validator->validated(),
        ];
    }

    public function simpanRekening(array $data, ?int $id = null): array
    {
        $existing = $id !== null ? RekeningTujuan::ambilDataRekening($id) : null;
        if ($id !== null && ! $existing) {
            return ['ok' => false, 'status' => 404, 'pesan' => 'Rekening tidak ditemukan.'];
        }

        $validation = $this->validasiDataRekening($data);
        if (! $validation['ok']) {
            return [
                'ok' => false,
                'status' => 422,
                'pesan' => 'Periksa kembali data rekening.',
                'errors' => $validation['errors'],
            ];
        }

        $payload = $validation['data'];

        if ($existing && $payload['status_ketersediaan'] === 'Nonaktif' && $this->periksaRekeningAktifTerakhir($existing->id_rekening)) {
            return [
                'ok' => false,
                'status' => 409,
                'pesan' => 'Minimal satu rekening harus berstatus aktif.',
            ];
        }

        try {
            $rekening = DB::transaction(fn () => RekeningTujuan::simpanRekening($payload, $existing));

            return [
                'ok' => true,
                'status' => $existing ? 200 : 201,
                'pesan' => $existing ? 'Rekening berhasil diperbarui' : 'Rekening berhasil ditambahkan',
                'data' => $this->formatRekening($rekening),
            ];
        } catch (\Throwable) {
            return [
                'ok' => false,
                'status' => 500,
                'pesan' => 'Gagal menyimpan data. Data sebelumnya dipertahankan. Silakan coba lagi.',
            ];
        }
    }

    public function periksaRekeningAktifTerakhir(int $id): bool
    {
        $rekening = RekeningTujuan::ambilDataRekening($id);
        if (! $rekening || $rekening->status_ketersediaan !== 'Aktif') {
            return false;
        }

        return RekeningTujuan::jumlahRekeningAktif() <= 1;
    }

    public function nonaktifkanRekening(int $id): array
    {
        $rekening = RekeningTujuan::ambilDataRekening($id);
        if (! $rekening) {
            return ['ok' => false, 'status' => 404, 'pesan' => 'Rekening tidak ditemukan.'];
        }

        if ($this->periksaRekeningAktifTerakhir($id)) {
            return [
                'ok' => false,
                'status' => 409,
                'pesan' => 'Minimal satu rekening harus berstatus aktif.',
            ];
        }

        try {
            $rekening->nonaktifkanRekening();

            return [
                'ok' => true,
                'status' => 200,
                'pesan' => 'Rekening berhasil dinonaktifkan.',
                'data' => $this->formatRekening($rekening->fresh()),
            ];
        } catch (\Throwable) {
            return [
                'ok' => false,
                'status' => 500,
                'pesan' => 'Gagal menyimpan data. Data sebelumnya dipertahankan. Silakan coba lagi.',
            ];
        }
    }

    public function aktifkanRekening(int $id): array
    {
        $rekening = RekeningTujuan::ambilDataRekening($id);
        if (! $rekening) {
            return ['ok' => false, 'status' => 404, 'pesan' => 'Rekening tidak ditemukan.'];
        }

        try {
            $rekening->aktifkanRekening();

            return [
                'ok' => true,
                'status' => 200,
                'pesan' => 'Rekening berhasil diaktifkan.',
                'data' => $this->formatRekening($rekening->fresh()),
            ];
        } catch (\Throwable) {
            return [
                'ok' => false,
                'status' => 500,
                'pesan' => 'Gagal menyimpan data. Data sebelumnya dipertahankan. Silakan coba lagi.',
            ];
        }
    }

    private function formatRekening(RekeningTujuan $r): array
    {
        return [
            'id' => (string) $r->id_rekening,
            'id_rekening' => $r->id_rekening,
            'nama_bank' => $r->nama_bank,
            'nomor_rekening' => $r->nomor_rekening,
            'nama_pemilik' => $r->nama_pemilik,
            'status' => $r->status_ketersediaan,
            'status_ketersediaan' => $r->status_ketersediaan,
        ];
    }
}
