<?php

namespace App\Services;

use App\Models\Katalog;
use App\Models\KategoriKomponen;
use App\Models\KategoriPaket;
use App\Models\Komponen;
use App\Models\Paket;
use App\Models\Pengaturan;
use App\Models\Produk;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ProdukPaketService
{
    public function bukaKatalog(?string $kategori = null): array
    {
        if ($kategori !== null && trim($kategori) !== '') {
            return $this->filterKatalog($kategori);
        }

        $katalog = Katalog::ambilKatalog();

        return [
            'kategori' => $katalog['kategori'],
            'paket' => $katalog['paket']->map(fn (Paket $p) => $this->formatPaketPublik($p))->values()->all(),
            'produk' => $katalog['produk']->map(fn (Produk $pr) => $this->formatProdukPublik($pr))->values()->all(),
        ];
    }

    public function filterKatalog(string $kategori): array
    {
        $all = Katalog::ambilKatalog();
        $filtered = Katalog::ambilKatalogKategori($kategori);

        return [
            'kategori' => $all['kategori'],
            'paket' => $filtered['paket']->map(fn (Paket $p) => $this->formatPaketPublik($p))->values()->all(),
            'produk' => $filtered['produk']->map(fn (Produk $pr) => $this->formatProdukPublik($pr))->values()->all(),
        ];
    }

    private function formatPaketPublik(Paket $p): array
    {
        $kursiKomp = $p->komponens->firstWhere('nama', 'Kursi + Sampul');

        return [
            'id' => $p->id_paket,
            'kategori' => $p->kategori?->nama ?? '',
            'nama' => $p->nama,
            'deskripsi' => (string) ($p->deskripsi ?? ''),
            'harga' => (float) $p->harga,
            'gambar_url' => $p->gambar_url,
            'fasilitas' => (string) ($p->fasilitas ?? ''),
            'layanan' => (string) ($p->layanan ?? ''),
            'kursi' => $kursiKomp?->pivot?->jumlah,
            'tersedia' => $p->status_ketersediaan === 'Aktif',
        ];
    }

    private function formatProdukPublik(Produk $pr): array
    {
        return [
            'id' => $pr->id_produk,
            'kategori' => $pr->kategori,
            'nama' => $pr->nama,
            'deskripsi' => (string) ($pr->deskripsi ?? ''),
            'harga' => (float) $pr->harga,
            'gambar_url' => $pr->gambar_url,
            'fasilitas' => (string) ($pr->fasilitas ?? ''),
            'layanan' => (string) ($pr->layanan ?? ''),
            'tersedia' => $pr->status_ketersediaan === 'Aktif',
        ];
    }

    public function bukaDetailPaketPublik(int $id): ?array
    {
        $p = Katalog::ambilDetailKatalog($id);
        if (! $p) {
            return null;
        }

        return [
            'id' => $p->id_paket,
            'kategori' => $p->kategori?->nama ?? '',
            'nama' => $p->nama,
            'deskripsi' => (string) ($p->deskripsi ?? ''),
            'harga' => (float) $p->harga,
            'gambar_url' => $p->gambar_url,
            'fasilitas' => (string) ($p->fasilitas ?? ''),
            'layanan' => (string) ($p->layanan ?? ''),
            'tersedia' => $p->status_ketersediaan === 'Aktif',
            'isi' => $p->komponens->map(function (Komponen $k) {
                return [
                    'kategori' => $k->kategori?->nama ?? 'Include',
                    'nama' => $k->nama,
                    'jumlah' => $k->pivot?->jumlah,
                    'keterangan' => $k->pivot?->keterangan,
                ];
            })->values()->all(),
        ];
    }

    public function bukaMenuProduk(?string $cari = null): array
    {
        return $this->bukaDaftarProduk($cari);
    }

    public function bukaDaftarProduk(?string $cari = null): array
    {
        return Produk::ambilDaftarProduk($cari)->map(fn (Produk $p) => $this->formatProduk($p))->all();
    }

    public function bukaFormulirProduk(): array
    {
        return [
            'status_options' => ['Aktif', 'Nonaktif'],
        ];
    }

    public function bukaFormulirUbahProduk(int $id): ?array
    {
        $produk = Produk::ambilDataProduk($id);

        return $produk ? $this->formatProduk($produk) : null;
    }

    /**
     * @return array{ok: bool, data?: array<string, mixed>, errors?: array<string, string>}
     */
    public function validasiDataProduk(array $data, ?UploadedFile $foto = null, ?int $ignoreId = null): array
    {
        $maksMb = Pengaturan::nilaiInt('maks_ukuran_bukti_mb', 5);
        $maksKb = $maksMb * 1024;

        $validator = Validator::make(
            array_merge($data, $foto ? ['foto' => $foto] : []),
            [
                'nama' => [
                    'required',
                    'string',
                    'max:100',
                    Rule::unique('produk', 'nama')->ignore($ignoreId, 'id_produk'),
                ],
                'deskripsi' => ['required', 'string'],
                'kategori' => ['required', Rule::in(['House Wedding', 'Wedding Gedung', 'Photo-Video', 'Sewa Baju'])],
                'harga' => ['required', 'numeric', 'min:0'],
                'fasilitas' => ['required', 'string'],
                'layanan' => ['required', 'string'],
                'status_ketersediaan' => ['required', Rule::in(['Aktif', 'Nonaktif'])],
                'foto' => ['nullable', 'file', 'mimetypes:image/jpeg,image/png', "max:{$maksKb}"],
            ],
            [
                'nama.required' => 'Nama wajib diisi',
                'nama.unique' => 'Nama produk sudah digunakan',
                'deskripsi.required' => 'Deskripsi wajib diisi',
                'kategori.required' => 'Kategori wajib dipilih',
                'kategori.in' => 'Kategori produk tidak valid',
                'harga.required' => 'Harga wajib diisi',
                'harga.numeric' => 'Harga harus berupa angka',
                'harga.min' => 'Harga tidak boleh negatif',
                'fasilitas.required' => 'Fasilitas wajib diisi',
                'layanan.required' => 'Layanan wajib diisi',
                'status_ketersediaan.required' => 'Status ketersediaan wajib dipilih',
                'status_ketersediaan.in' => 'Status ketersediaan harus Aktif atau Nonaktif',
                'foto.mimetypes' => 'Foto harus berformat PNG atau JPG',
                'foto.max' => "Ukuran foto maksimal {$maksMb} MB",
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

        $validated = $validator->validated();

        return [
            'ok' => true,
            'data' => [
                'nama' => trim((string) $validated['nama']),
                'deskripsi' => trim((string) $validated['deskripsi']),
                'kategori' => $validated['kategori'],
                'harga' => (float) $validated['harga'],
                'fasilitas' => trim((string) $validated['fasilitas']),
                'layanan' => trim((string) $validated['layanan']),
                'status_ketersediaan' => $validated['status_ketersediaan'],
            ],
        ];
    }

    public function simpanProduk(array $data, ?UploadedFile $foto = null, ?int $id = null): array
    {
        $existing = $id !== null ? Produk::ambilDataProduk($id) : null;
        if ($id !== null && ! $existing) {
            return ['ok' => false, 'status' => 404, 'pesan' => 'Produk tidak ditemukan.'];
        }

        $validation = $this->validasiDataProduk($data, $foto, $id);
        if (! $validation['ok']) {
            return [
                'ok' => false,
                'status' => 422,
                'pesan' => 'Periksa kembali data produk.',
                'errors' => $validation['errors'],
            ];
        }

        $payload = $validation['data'];

        if ($foto) {
            $payload['gambar_url'] = $this->simpanFotoKatalog($foto);
        }

        try {
            $produk = DB::transaction(fn () => Produk::simpanProduk($payload, $existing));

            return [
                'ok' => true,
                'status' => $existing ? 200 : 201,
                'pesan' => $existing ? 'Produk berhasil diperbarui' : 'Produk berhasil ditambahkan',
                'data' => $this->formatProduk($produk),
            ];
        } catch (\Throwable) {
            return [
                'ok' => false,
                'status' => 500,
                'pesan' => 'Gagal menyimpan data. Data sebelumnya dipertahankan. Silakan coba lagi.',
            ];
        }
    }

    public function aktifkanProduk(int $id): array
    {
        $produk = Produk::ambilDataProduk($id);
        if (! $produk) {
            return ['ok' => false, 'status' => 404, 'pesan' => 'Produk tidak ditemukan.'];
        }

        $produk->aktifkanProduk();

        return [
            'ok' => true,
            'status' => 200,
            'pesan' => 'Produk berhasil diaktifkan.',
            'data' => $this->formatProduk($produk->fresh()),
        ];
    }

    public function nonaktifkanProduk(int $id): array
    {
        $produk = Produk::ambilDataProduk($id);
        if (! $produk) {
            return ['ok' => false, 'status' => 404, 'pesan' => 'Produk tidak ditemukan.'];
        }

        $produk->nonaktifkanProduk();

        return [
            'ok' => true,
            'status' => 200,
            'pesan' => 'Produk berhasil dinonaktifkan.',
            'data' => $this->formatProduk($produk->fresh()),
        ];
    }

    public function bukaDaftarPaket(?string $cari = null, ?string $kategori = null): array
    {
        return Paket::ambilDaftarPaket($cari, $kategori)
            ->map(fn (Paket $p) => $this->formatPaket($p))
            ->all();
    }

    public function ambilDaftarKomponen(): array
    {
        return Komponen::query()
            ->with('kategori')
            ->orderBy('id_kategori_komponen')
            ->orderBy('nama')
            ->get()
            ->map(fn (Komponen $k) => [
                'id_komponen' => $k->id_komponen,
                'nama' => $k->nama,
                'kelompok' => $k->kategori?->nama ?? 'Include',
            ])
            ->all();
    }

    /**
     * @return array{ok: bool, errors?: array<string, string>}
     */
    public function validasiDataKomponen(array $isi): array
    {
        $validator = Validator::make(
            ['isi' => $isi],
            [
                'isi' => ['required', 'array'],
                'isi.*.kelompok' => ['required', 'string', 'exists:kategori_komponen,nama'],
                'isi.*.komponen' => ['required', 'string', 'max:100'],
                'isi.*.jumlah' => ['nullable', 'integer', 'min:1'],
                'isi.*.keterangan' => ['nullable', 'string', 'max:150'],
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

        return ['ok' => true];
    }

    public function simpanKomponenPaket(Paket $paket, array $isi): void
    {
        $sync = [];
        foreach ($isi as $row) {
            $katKomponen = KategoriKomponen::query()
                ->where('nama', $row['kelompok'])
                ->firstOrFail();

            $namaKomp = trim((string) $row['komponen']);
            $komponen = Komponen::query()->firstOrCreate(
                ['nama' => $namaKomp],
                ['id_kategori_komponen' => $katKomponen->id_kategori_komponen]
            );

            $ketRaw = $row['keterangan'] ?? ($row['spesifikasi'] ?? null);
            $sync[$komponen->id_komponen] = [
                'jumlah' => isset($row['jumlah']) && $row['jumlah'] !== '' ? (int) $row['jumlah'] : null,
                'keterangan' => $ketRaw !== null && trim((string) $ketRaw) !== ''
                    ? trim((string) $ketRaw)
                    : null,
            ];
        }

        $paket->komponens()->sync($sync);
    }

    public function bukaFormulirPaket(): array
    {
        return [
            'kategori_paket' => KategoriPaket::query()->orderBy('id_kategori_paket')->get(['id_kategori_paket', 'nama']),
            'kategori_komponen' => KategoriKomponen::query()->orderBy('id_kategori_komponen')->get(['id_kategori_komponen', 'nama']),
            'komponen' => $this->ambilDaftarKomponen(),
        ];
    }

    public function bukaFormulirUbahPaket(int $id): ?array
    {
        $paket = Paket::ambilDataPaket($id);

        return $paket ? $this->formatPaket($paket) : null;
    }

    /**
     * @return array{ok: bool, data?: array<string, mixed>, isi?: array<int, array<string, mixed>>, errors?: array<string, string>}
     */
    public function validasiDataPaket(array $data, ?UploadedFile $foto = null, ?int $ignoreId = null): array
    {
        $maksMb = Pengaturan::nilaiInt('maks_ukuran_bukti_mb', 5);
        $maksKb = $maksMb * 1024;

        $idKategori = $data['id_kategori_paket'] ?? null;
        if (! $idKategori && ! empty($data['kategori'])) {
            $idKategori = KategoriPaket::query()->where('nama', $data['kategori'])->value('id_kategori_paket');
        }

        $input = array_merge($data, [
            'id_kategori_paket' => $idKategori,
        ]);
        if ($foto) {
            $input['foto'] = $foto;
        }

        $validator = Validator::make(
            $input,
            [
                'nama' => [
                    'required',
                    'string',
                    'max:100',
                    Rule::unique('paket', 'nama')->ignore($ignoreId, 'id_paket'),
                ],
                'id_kategori_paket' => ['required', 'integer', 'exists:kategori_paket,id_kategori_paket'],
                'deskripsi' => ['required', 'string'],
                'harga' => ['required', 'numeric', 'min:0'],
                'fasilitas' => ['required', 'string'],
                'layanan' => ['required', 'string'],
                'status_ketersediaan' => ['required', Rule::in(['Aktif', 'Nonaktif'])],
                'foto' => ['nullable', 'file', 'mimetypes:image/jpeg,image/png', "max:{$maksKb}"],
                'isi' => ['nullable', 'array'],
                'isi.*.kelompok' => ['required_with:isi', 'string', 'exists:kategori_komponen,nama'],
                'isi.*.komponen' => ['required_with:isi', 'string', 'max:100'],
                'isi.*.jumlah' => ['nullable', 'integer', 'min:1'],
                'isi.*.keterangan' => ['nullable', 'string', 'max:150'],
                'isi.*.spesifikasi' => ['nullable', 'string', 'max:150'],
            ],
            [
                'nama.required' => 'Nama wajib diisi',
                'nama.unique' => 'Nama paket sudah digunakan',
                'id_kategori_paket.required' => 'Kategori paket wajib dipilih',
                'id_kategori_paket.exists' => 'Kategori paket tidak valid',
                'deskripsi.required' => 'Deskripsi wajib diisi',
                'harga.required' => 'Harga wajib diisi',
                'harga.numeric' => 'Harga harus berupa angka',
                'harga.min' => 'Harga tidak boleh negatif',
                'fasilitas.required' => 'Fasilitas wajib diisi',
                'layanan.required' => 'Layanan wajib diisi',
                'status_ketersediaan.required' => 'Status ketersediaan wajib dipilih',
                'status_ketersediaan.in' => 'Status ketersediaan harus Aktif atau Nonaktif',
                'foto.mimetypes' => 'Foto harus berformat PNG atau JPG',
                'foto.max' => "Ukuran foto maksimal {$maksMb} MB",
                'isi.*.kelompok.required_with' => 'Kelompok komponen wajib dipilih',
                'isi.*.komponen.required_with' => 'Komponen isi paket wajib diisi',
                'isi.*.jumlah.integer' => 'Jumlah komponen harus berupa angka',
                'isi.*.jumlah.min' => 'Jumlah komponen minimal 1',
            ]
        );

        if ($validator->fails()) {
            $errors = collect($validator->errors()->messages())
                ->map(fn ($msgs) => $msgs[0])
                ->all();

            foreach (array_keys($errors) as $key) {
                if (str_starts_with($key, 'isi.')) {
                    $errors['isi'] = $errors[$key];
                    break;
                }
            }

            return [
                'ok' => false,
                'errors' => $errors,
            ];
        }

        $validated = $validator->validated();

        return [
            'ok' => true,
            'data' => [
                'id_kategori_paket' => (int) $validated['id_kategori_paket'],
                'nama' => trim((string) $validated['nama']),
                'deskripsi' => trim((string) $validated['deskripsi']),
                'harga' => (float) $validated['harga'],
                'fasilitas' => trim((string) $validated['fasilitas']),
                'layanan' => trim((string) $validated['layanan']),
                'status_ketersediaan' => $validated['status_ketersediaan'],
            ],
            'isi' => $validated['isi'] ?? [],
        ];
    }

    public function simpanPaket(array $data, ?UploadedFile $foto = null, ?int $id = null): array
    {
        $existing = $id !== null ? Paket::ambilDataPaket($id) : null;
        if ($id !== null && ! $existing) {
            return ['ok' => false, 'status' => 404, 'pesan' => 'Paket tidak ditemukan.'];
        }

        $validation = $this->validasiDataPaket($data, $foto, $id);
        if (! $validation['ok']) {
            return [
                'ok' => false,
                'status' => 422,
                'pesan' => 'Periksa kembali data paket.',
                'errors' => $validation['errors'],
            ];
        }

        $payload = $validation['data'];
        $isi = $validation['isi'];

        if ($foto) {
            $payload['gambar_url'] = $this->simpanFotoKatalog($foto);
        }

        try {
            $paket = DB::transaction(function () use ($payload, $existing, $isi) {
                $paket = Paket::simpanPaket($payload, $existing);

                if (is_array($isi)) {
                    $this->simpanKomponenPaket($paket, $isi);
                }

                return $paket->fresh(['kategori', 'komponens.kategori']);
            });

            return [
                'ok' => true,
                'status' => $existing ? 200 : 201,
                'pesan' => $existing ? 'Paket berhasil diperbarui' : 'Paket berhasil ditambahkan',
                'data' => $this->formatPaket($paket),
            ];
        } catch (\Throwable) {
            return [
                'ok' => false,
                'status' => 500,
                'pesan' => 'Gagal menyimpan data. Data sebelumnya dipertahankan. Silakan coba lagi.',
            ];
        }
    }

    public function aktifkanPaket(int $id): array
    {
        $paket = Paket::ambilDataPaket($id);
        if (! $paket) {
            return ['ok' => false, 'status' => 404, 'pesan' => 'Paket tidak ditemukan.'];
        }

        $paket->aktifkanPaket();

        return [
            'ok' => true,
            'status' => 200,
            'pesan' => 'Paket berhasil diaktifkan.',
            'data' => $this->formatPaket($paket->fresh(['kategori', 'komponens.kategori'])),
        ];
    }

    public function nonaktifkanPaket(int $id): array
    {
        $paket = Paket::ambilDataPaket($id);
        if (! $paket) {
            return ['ok' => false, 'status' => 404, 'pesan' => 'Paket tidak ditemukan.'];
        }

        $paket->nonaktifkanPaket();

        return [
            'ok' => true,
            'status' => 200,
            'pesan' => 'Paket berhasil dinonaktifkan.',
            'data' => $this->formatPaket($paket->fresh(['kategori', 'komponens.kategori'])),
        ];
    }

    private function simpanFotoKatalog(UploadedFile $foto): string
    {
        $dir = public_path('uploads/katalog');
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $ext = strtolower($foto->guessExtension() ?: $foto->getClientOriginalExtension() ?: 'jpg');
        $filename = Str::random(32).'.'.$ext;
        $foto->move($dir, $filename);

        return '/uploads/katalog/'.$filename;
    }

    private function formatProduk(Produk $p): array
    {
        return [
            'id' => (string) $p->id_produk,
            'id_produk' => $p->id_produk,
            'nama' => $p->nama,
            'deskripsi' => (string) ($p->deskripsi ?? ''),
            'kategori' => $p->kategori,
            'harga' => (float) $p->harga,
            'fasilitas' => (string) ($p->fasilitas ?? ''),
            'layanan' => (string) ($p->layanan ?? ''),
            'status' => $p->status_ketersediaan,
            'status_ketersediaan' => $p->status_ketersediaan,
            'foto' => $p->gambar_url,
            'gambar_url' => $p->gambar_url,
        ];
    }

    private function formatPaket(Paket $p): array
    {
        $isi = $p->komponens->map(function (Komponen $k) {
            return [
                'kelompok' => $k->kategori?->nama ?? 'Include',
                'komponen' => $k->nama,
                'jumlah' => $k->pivot?->jumlah,
                'keterangan' => (string) ($k->pivot?->keterangan ?? ''),
            ];
        })->values()->all();

        return [
            'id' => (string) $p->id_paket,
            'id_paket' => $p->id_paket,
            'id_kategori_paket' => $p->id_kategori_paket,
            'kategori' => $p->kategori?->nama ?? '',
            'nama' => $p->nama,
            'deskripsi' => (string) ($p->deskripsi ?? ''),
            'harga' => (float) $p->harga,
            'fasilitas' => (string) ($p->fasilitas ?? ''),
            'layanan' => (string) ($p->layanan ?? ''),
            'status' => $p->status_ketersediaan,
            'status_ketersediaan' => $p->status_ketersediaan,
            'foto' => $p->gambar_url,
            'gambar_url' => $p->gambar_url,
            'isi' => $isi,
        ];
    }
}
