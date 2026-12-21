import { CONFIG } from './config'
import type {
  ApiErrorShape,
  InstruksiPembayaran,
  InvoiceResponse,
  IsiPaketItem,
  KatalogResponse,
  PaketDetailResponse,
  PesananAksesRequest,
  PesananAksesResponse,
  PesananCreatedResponse,
  PesananRequest,
} from './types'
import {
  apakahWAValid,
  bersihWA,
  formatRupiah,
  getOrderItemJumlah,
  validasiBerkasBukti,
} from './utils'

const PESAN_LAYANAN_BERMASALAH = 'Layanan sedang bermasalah, coba lagi nanti'

function buatError(status: number, error: string, pesan: string): ApiErrorShape {
  return { status, error, pesan }
}

export function apakahApiError(err: unknown): err is ApiErrorShape {
  return (
    typeof err === 'object' &&
    err !== null &&
    'pesan' in err &&
    typeof (err as ApiErrorShape).pesan === 'string'
  )
}

// ============================================================================
// Pembungkus API Utama (Otomatis beralih antara Mock JSON & API Web 2)
// ============================================================================
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (CONFIG.USE_MOCK) {
    return mockRequest<T>(path, options)
  }

  let res: Response
  try {
    res = await fetch(CONFIG.API_BASE + path, options)
  } catch {
    throw buatError(0, 'jaringan', PESAN_LAYANAN_BERMASALAH)
  }

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    if (res.status >= 500) {
      throw buatError(res.status, 'server', data.pesan || PESAN_LAYANAN_BERMASALAH)
    }
    throw buatError(
      res.status,
      data.error || 'permintaan',
      data.pesan || PESAN_LAYANAN_BERMASALAH
    )
  }

  return data as T
}

export const getKatalog = (kategori?: string) => {
  const qs =
    kategori && kategori !== 'Semua'
      ? `?kategori=${encodeURIComponent(kategori)}`
      : ''
  return request<KatalogResponse>(`/katalog${qs}`)
}

export const getDetailPaket = (id: number) =>
  request<PaketDetailResponse>(`/paket/${id}`)

export const kirimPesanan = (body: PesananRequest) =>
  request<PesananCreatedResponse>('/pesanan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

export const cekPesanan = (body: PesananAksesRequest) =>
  request<PesananAksesResponse>('/pesanan/akses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

export const perbaikiDataAcara = (body: {
  nomor_pesanan: string
  nomor_whatsapp: string
  tanggal_acara: string | null
  tanggal_belum_pasti: boolean
  lokasi_acara: string
  kebutuhan_acara: string
}) =>
  request<PesananAksesResponse>('/pesanan/data-acara', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

export const ambilInvoice = (body: PesananAksesRequest) =>
  request<InvoiceResponse>('/invoice', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

// Catatan penting: Untuk upload FormData, JANGAN isi header Content-Type secara manual
export const unggahBukti = (formData: FormData) =>
  request<{ status: string }>('/pembayaran/bukti', {
    method: 'POST',
    body: formData,
  })

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function parseFilenameDisposition(header: string | null, fallback: string): string {
  if (!header) return fallback
  const match = header.match(/filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/i)
  return match?.[1] ? decodeURIComponent(match[1].trim()) : fallback
}

// Endpoint baru POST /invoice/pdf (HalamanInvoice.kirimFileInvoice())
export async function downloadInvoicePdf(
  body: PesananAksesRequest,
  suggestedNomorInvoice?: string
): Promise<void> {
  const fallbackName = `Invoice_${
    suggestedNomorInvoice || `INV-${body.nomor_pesanan.trim().toUpperCase()}`
  }.pdf`

  if (CONFIG.USE_MOCK) {
    const inv = await mockRequest<InvoiceResponse>('/invoice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const blob = buildMockInvoicePdf(inv)
    triggerBlobDownload(blob, `Invoice_${inv.nomor_invoice}.pdf`)
    return
  }

  let res: Response
  try {
    res = await fetch(`${CONFIG.API_BASE}/invoice/pdf`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    throw buatError(0, 'jaringan', PESAN_LAYANAN_BERMASALAH)
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    if (res.status >= 500) {
      throw buatError(res.status, 'server', data.pesan || PESAN_LAYANAN_BERMASALAH)
    }
    throw buatError(
      res.status,
      data.error || 'invoice',
      data.pesan || PESAN_LAYANAN_BERMASALAH
    )
  }

  const blob = await res.blob()
  const filename = parseFilenameDisposition(
    res.headers.get('Content-Disposition'),
    fallbackName
  )
  triggerBlobDownload(blob, filename)
}

function escapePdfText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
}

function buildMockInvoicePdf(inv: InvoiceResponse): Blob {
  const lines = [
    'RIAS PESTA WEDDING ORGANIZER',
    `INVOICE: ${inv.nomor_invoice}`,
    `Nomor Pesanan: ${inv.nomor_pesanan}`,
    `Nama Pemesan: ${inv.nama}`,
    `Status Pembayaran: ${inv.status_pembayaran}`,
    '--------------------------------------------------',
    ...inv.items.map(
      (item) =>
        `${item.nama} (${getOrderItemJumlah(item)}x) - ${formatRupiah(item.subtotal)}`
    ),
    '--------------------------------------------------',
    `Total Harga : ${formatRupiah(inv.total_harga)}`,
    `Nominal DP  : ${formatRupiah(inv.nominal_dp)}`,
    `Total Bayar : ${formatRupiah(inv.total_dibayar)}`,
    `Sisa Tagihan: ${formatRupiah(inv.sisa_tagihan)}`,
  ]

  const contentOps = [
    'BT',
    '/F1 11 Tf',
    '50 760 Td',
    '16 TL',
    ...lines.map((line, i) =>
      i === 0
        ? `(${escapePdfText(line)}) Tj`
        : `T* (${escapePdfText(line)}) Tj`
    ),
    'ET',
  ].join('\n')

  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
    `4 0 obj << /Length ${contentOps.length} >> stream\n${contentOps}\nendstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
  ]

  let pdf = '%PDF-1.4\n'
  const offsets: number[] = []
  for (const obj of objects) {
    offsets.push(pdf.length)
    pdf += `${obj}\n`
  }
  const xrefPos = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`

  return new Blob([pdf], { type: 'application/pdf' })
}

// ============================================================================
// Implementasi Mock Kontrak API Web 2 (Aktif selama CONFIG.USE_MOCK === true)
// ============================================================================
const MOCK_DB_KEY = 'rias_pesta_mock_web2_orders_v3'

interface MockStoredOrder extends PesananAksesResponse {
  kode_referensi: string
  nomor_whatsapp: string
  invoice_terbit: boolean
  total_dibayar: number
  status_pembayaran_invoice: string
}

const REKENING_RIAS_PESTA: InstruksiPembayaran = {
  bank: 'Bank BRI',
  nama_bank: 'Bank BRI',
  nomor_rekening: '1234-5678-9012',
  atas_nama: 'Rias Pesta',
  nama_pemilik: 'Rias Pesta',
}

const REKENING_TUJUAN_AKTIF: InstruksiPembayaran[] = [
  REKENING_RIAS_PESTA,
  {
    bank: 'Bank BCA',
    nama_bank: 'Bank BCA',
    nomor_rekening: '8210-4455-6677',
    atas_nama: 'Rias Pesta',
    nama_pemilik: 'Rias Pesta',
  },
]

const DETAIL_ISI_PAKET: Record<number, IsiPaketItem[]> = {
  1: [
    { kategori: 'Dekorasi', nama: 'Pelaminan + Pentas', jumlah: null, spesifikasi: 'Pentas 4M bunga kombinasi segar & artifisial' },
    { kategori: 'Dekorasi', nama: 'Taman Mini & Kotak Angpau', jumlah: 2, spesifikasi: 'Standing lampu & kotak angpau kayu ukir' },
    { kategori: 'Tenda', nama: 'Tenda Dekorasi Balon', jumlah: 2, spesifikasi: 'Ukuran 4x6M per lokal' },
    { kategori: 'Tenda', nama: 'Kursi + Sampul Pita', jumlah: 80, spesifikasi: 'Sampul kain krem & pita marun' },
    { kategori: 'Include', nama: 'Meja Prasmanan Lengkap', jumlah: 1, spesifikasi: 'Pemanas lauk 5 set & piring 100 buah' },
    { kategori: 'Attire & Makeup', nama: 'Rias & Busana Pengantin Akad + Resepsi', jumlah: 2, spesifikasi: '1 pasang akad + 1 pasang resepsi' },
    { kategori: 'Attire & Makeup', nama: 'Busana Orang Tua & Besan', jumlah: 2, spesifikasi: 'Kebaya & teluk belanga lengkap songket' },
  ],
  2: [
    { kategori: 'Dekorasi', nama: 'Pelaminan + Pentas 6 Meter', jumlah: null, spesifikasi: 'Rangkaian mawar segar & anggrek' },
    { kategori: 'Dekorasi', nama: 'Gerbang Masuk & Pergola Bunga', jumlah: 1, spesifikasi: 'Lengkungan bunga pintu penyambutan tamu' },
    { kategori: 'Tenda', nama: 'Tenda Plafon Serut VIP', jumlah: 3, spesifikasi: 'Ukuran 4x6M lengkap lampu gantung' },
    { kategori: 'Tenda', nama: 'Kursi + Sampul Pita', jumlah: 150, spesifikasi: 'Kursi futura bersampul penuh' },
    { kategori: 'Include', nama: 'Blower Pendingin (Misty Fan)', jumlah: 2, spesifikasi: 'Kipas embun area tenda tamu' },
    { kategori: 'Attire & Makeup', nama: 'Rias & Busana Pengantin', jumlah: 3, spesifikasi: 'Akad nikah + 2 kali ganti busana resepsi' },
    { kategori: 'Attire & Makeup', nama: 'Rias & Busana Orang Tua + Pagar Ayu', jumlah: 6, spesifikasi: '2 pasang orang tua + 4 pagar ayu' },
  ],
  3: [
    { kategori: 'Dekorasi', nama: 'Pelaminan Gedung 8 Meter', jumlah: null, spesifikasi: 'Bentang 8M dengan lampu sorot hangat' },
    { kategori: 'Dekorasi', nama: 'Lorong Jalan Pengantin & Standing Flower', jumlah: 6, spesifikasi: 'Karpet jalan & 6 titik standing flower' },
    { kategori: 'Include', nama: 'Area Penyambutan & Meja Buku Tamu', jumlah: 2, spesifikasi: 'Meja penerima tamu + 2 kotak angpau' },
    { kategori: 'Attire & Makeup', nama: 'Rias & Busana Pengantin', jumlah: 2, spesifikasi: 'Pilihan kebaya payet atau adat sunting' },
    { kategori: 'Attire & Makeup', nama: 'Rias & Busana Orang Tua + Among Tamu', jumlah: 6, spesifikasi: '2 pasang orang tua + 4 pasang among tamu' },
  ],
  4: [
    { kategori: 'Dekorasi', nama: 'Pelaminan Gedung 10–12 Meter', jumlah: null, spesifikasi: 'Rangkaian bunga segar penuh & lampu gantung' },
    { kategori: 'Dekorasi', nama: 'Gazebo Pintu Masuk & Galeri Foto', jumlah: 1, spesifikasi: 'Gazebo lorong masuk + bingkai foto' },
    { kategori: 'Attire & Makeup', nama: 'Rias & Busana Pengantin Koleksi Utama', jumlah: 3, spesifikasi: 'Termasuk pilihan sunting & songket tenun' },
    { kategori: 'Attire & Makeup', nama: 'Rias & Busana Keluarga & Pendamping', jumlah: 10, spesifikasi: '2 pasang orang tua + 6 pagar ayu / among tamu' },
    { kategori: 'Include', nama: 'Tim Foto, Video & Pengarah Acara', jumlah: 1, spesifikasi: '2 fotografer, 1 videografer, 3 kru hari-H' },
  ],
  5: [
    { kategori: 'Include', nama: 'Liputan Foto Akad & Resepsi', jumlah: 2, spesifikasi: '2 fotografer (maksimal 8 jam kerja)' },
    { kategori: 'Include', nama: 'Album Kolase Hardcover', jumlah: 1, spesifikasi: 'Ukuran 20x30 cm, 20 halaman cetak' },
    { kategori: 'Include', nama: 'Video Ringkasan Acara (4K)', jumlah: 1, spesifikasi: 'Teaser 1 menit + highlight 4 menit' },
    { kategori: 'Include', nama: 'Flashdisk Seluruh File Foto Pilihan', jumlah: 1, spesifikasi: 'File foto hasil olah warna & mentah pilihan' },
  ],
  6: [
    { kategori: 'Dekorasi', nama: 'Pelaminan Adat Melayu / Rumah Gadang', jumlah: null, spesifikasi: 'Bentang 8M ukiran kayu & tabir beludru' },
    { kategori: 'Include', nama: 'Perangkat Tepuk Tepung Tawar', jumlah: 1, spesifikasi: 'Pahar kuningan, beras kunyit, air mawar' },
    { kategori: 'Attire & Makeup', nama: 'Busana Adat Sunting Sepasang', jumlah: 2, spesifikasi: 'Tenun songket & sunting klasik' },
  ],
}

function buatDataAwalMockOrders(): MockStoredOrder[] {
  return [
    {
      kode_referensi: 'seed-ref-101',
      nomor_pesanan: 'RP-2026-101',
      nama: 'Nadia Putri',
      nomor_whatsapp: '081200000001',
      tanggal_acara: '2026-09-20',
      tanggal_belum_pasti: false,
      lokasi_acara: 'Jalan Melati No. 15, Pekanbaru',
      kebutuhan_acara: 'Resepsi pernikahan di kediaman orang tua',
      items: [
        {
          nama: 'House Wedding Silver',
          jenis_item: 'Paket',
          jumlah: 1,
          qty: 1,
          harga_satuan: 8000000,
          subtotal: 8000000,
        },
      ],
      status_pesanan: 'Menunggu Validasi',
      status_dp: 'Belum Dapat Dibayar',
      status_pelunasan: 'Belum Lunas',
      total_biaya: 8000000,
      nominal_dp: 4000000,
      sisa_tagihan: 4000000,
      alasan_status: null,
      alasan_penolakan: null,
      instruksi_pembayaran: null,
      rekening_tujuan: [],
      dapat_unggah_dp: false,
      dapat_unggah_pelunasan: false,
      invoice_terbit: false,
      total_dibayar: 0,
      status_pembayaran_invoice: 'Menunggu Pembayaran DP',
    },
    {
      kode_referensi: 'seed-ref-102',
      nomor_pesanan: 'RP-2026-102',
      nama: 'Nadia Putri',
      nomor_whatsapp: '081200000001',
      tanggal_acara: '2026-09-20',
      tanggal_belum_pasti: false,
      lokasi_acara: 'Jalan Melati No. 15, Pekanbaru',
      kebutuhan_acara: 'Resepsi pernikahan adat Melayu nuansa marun krem',
      items: [
        {
          nama: 'House Wedding Silver',
          jenis_item: 'Paket',
          jumlah: 1,
          qty: 1,
          harga_satuan: 8000000,
          subtotal: 8000000,
        },
      ],
      status_pesanan: 'Tervalidasi',
      status_dp: 'Menunggu Pembayaran DP',
      status_pelunasan: 'Belum Lunas',
      total_biaya: 8000000,
      nominal_dp: 4000000,
      sisa_tagihan: 4000000,
      alasan_status: null,
      alasan_penolakan: null,
      instruksi_pembayaran: REKENING_RIAS_PESTA,
      rekening_tujuan: REKENING_TUJUAN_AKTIF,
      dapat_unggah_dp: true,
      dapat_unggah_pelunasan: false,
      invoice_terbit: true,
      total_dibayar: 0,
      status_pembayaran_invoice: 'Menunggu Pembayaran DP',
    },
    {
      kode_referensi: 'seed-ref-103',
      nomor_pesanan: 'RP-2026-103',
      nama: 'Nadia Putri',
      nomor_whatsapp: '081200000001',
      tanggal_acara: '2026-09-20',
      tanggal_belum_pasti: false,
      lokasi_acara: 'Jalan Melati No. 15, Pekanbaru',
      kebutuhan_acara: 'Resepsi pernikahan + sewa baju pendamping anak',
      items: [
        {
          nama: 'House Wedding Silver',
          jenis_item: 'Paket',
          jumlah: 1,
          qty: 1,
          harga_satuan: 8000000,
          subtotal: 8000000,
        },
        {
          nama: 'Sewa Baju Pendamping & Anak',
          jenis_item: 'Produk',
          jumlah: 2,
          qty: 2,
          harga_satuan: 100000,
          subtotal: 200000,
        },
      ],
      status_pesanan: 'DP Terbayar',
      status_dp: 'Terverifikasi',
      status_pelunasan: 'Belum Lunas',
      total_biaya: 8200000,
      nominal_dp: 4100000,
      sisa_tagihan: 4100000,
      alasan_status: null,
      alasan_penolakan: null,
      instruksi_pembayaran: null,
      rekening_tujuan: [],
      dapat_unggah_dp: false,
      dapat_unggah_pelunasan: false,
      invoice_terbit: true,
      total_dibayar: 4100000,
      status_pembayaran_invoice: 'DP Terverifikasi',
    },
    {
      kode_referensi: 'seed-ref-104',
      nomor_pesanan: 'RP-2026-104',
      nama: 'Nadia Putri',
      nomor_whatsapp: '081200000001',
      tanggal_acara: '2026-09-20',
      tanggal_belum_pasti: false,
      lokasi_acara: 'Jalan Melati No. 15, Pekanbaru',
      kebutuhan_acara: 'Resepsi pernikahan selesai, siap pelunasan akhir',
      items: [
        {
          nama: 'House Wedding Silver',
          jenis_item: 'Paket',
          jumlah: 1,
          qty: 1,
          harga_satuan: 8000000,
          subtotal: 8000000,
        },
      ],
      status_pesanan: 'Acara Selesai',
      status_dp: 'Terverifikasi',
      status_pelunasan: 'Belum Lunas',
      total_biaya: 8000000,
      nominal_dp: 4000000,
      sisa_tagihan: 4000000,
      alasan_status: null,
      alasan_penolakan: null,
      instruksi_pembayaran: REKENING_RIAS_PESTA,
      rekening_tujuan: REKENING_TUJUAN_AKTIF,
      dapat_unggah_dp: false,
      dapat_unggah_pelunasan: true,
      invoice_terbit: true,
      total_dibayar: 4000000,
      status_pembayaran_invoice: 'DP Terverifikasi',
    },
    {
      kode_referensi: 'seed-ref-105',
      nomor_pesanan: 'RP-2026-105',
      nama: 'Nadia Putri',
      nomor_whatsapp: '081200000001',
      tanggal_acara: '2026-08-15',
      tanggal_belum_pasti: false,
      lokasi_acara: 'Gedung Dharma Wanita, Jalan Diponegoro, Pekanbaru',
      kebutuhan_acara: 'Resepsi gedung 500 undangan',
      items: [
        {
          nama: 'Wedding Gedung Intimate Ballroom',
          jenis_item: 'Paket',
          jumlah: 1,
          qty: 1,
          harga_satuan: 18500000,
          subtotal: 18500000,
        },
      ],
      status_pesanan: 'Acara Selesai',
      status_dp: 'Terverifikasi',
      status_pelunasan: 'Lunas',
      total_biaya: 18500000,
      nominal_dp: 9250000,
      sisa_tagihan: 0,
      alasan_status: null,
      alasan_penolakan: null,
      instruksi_pembayaran: null,
      rekening_tujuan: [],
      dapat_unggah_dp: false,
      dapat_unggah_pelunasan: false,
      invoice_terbit: true,
      total_dibayar: 18500000,
      status_pembayaran_invoice: 'Lunas',
    },
    {
      kode_referensi: 'seed-ref-106',
      nomor_pesanan: 'RP-2026-106',
      nama: 'Nadia Putri',
      nomor_whatsapp: '081200000001',
      tanggal_acara: '2026-10-10',
      tanggal_belum_pasti: false,
      lokasi_acara: 'Perumahan Taman Anggrek Blok C4, Tampan, Pekanbaru',
      kebutuhan_acara: 'Pemasangan tenda 3 lokal di halaman depan',
      items: [
        {
          nama: 'House Wedding Gold',
          jenis_item: 'Paket',
          jumlah: 1,
          qty: 1,
          harga_satuan: 13500000,
          subtotal: 13500000,
        },
      ],
      status_pesanan: 'Perlu Klarifikasi',
      status_dp: 'Belum Dapat Dibayar',
      status_pelunasan: 'Belum Lunas',
      total_biaya: 13500000,
      nominal_dp: 6750000,
      sisa_tagihan: 6750000,
      alasan_status:
        'Mohon konfirmasi lebar jalan depan rumah untuk pemasangan tenda VIP 4x6 meter melalui WhatsApp Admin Rias Pesta.',
      alasan_penolakan: null,
      instruksi_pembayaran: null,
      rekening_tujuan: [],
      dapat_unggah_dp: false,
      dapat_unggah_pelunasan: false,
      invoice_terbit: false,
      total_dibayar: 0,
      status_pembayaran_invoice: 'Menunggu Pembayaran DP',
    },
    {
      kode_referensi: 'seed-ref-107',
      nomor_pesanan: 'RP-2026-107',
      nama: 'Nadia Putri',
      nomor_whatsapp: '081200000001',
      tanggal_acara: '2026-11-08',
      tanggal_belum_pasti: false,
      lokasi_acara: 'Jalan Arifin Ahmad No. 88, Pekanbaru',
      kebutuhan_acara: 'Akad & resepsi rumah',
      items: [
        {
          nama: 'House Wedding Silver',
          jenis_item: 'Paket',
          jumlah: 1,
          qty: 1,
          harga_satuan: 8000000,
          subtotal: 8000000,
        },
      ],
      status_pesanan: 'Tervalidasi',
      status_dp: 'Ditolak',
      status_pelunasan: 'Belum Lunas',
      total_biaya: 8000000,
      nominal_dp: 4000000,
      sisa_tagihan: 4000000,
      alasan_status: null,
      alasan_penolakan:
        'Bukti transfer yang diunggah terpotong dan nominal pembayaran tidak terbaca jelas. Silakan unggah kembali foto atau PDF bukti transfer yang utuh.',
      instruksi_pembayaran: REKENING_RIAS_PESTA,
      rekening_tujuan: REKENING_TUJUAN_AKTIF,
      dapat_unggah_dp: true,
      dapat_unggah_pelunasan: false,
      invoice_terbit: true,
      total_dibayar: 0,
      status_pembayaran_invoice: 'Menunggu Pembayaran DP',
    },
  ]
}

function bacaMockOrders(): MockStoredOrder[] {
  try {
    const raw = localStorage.getItem(MOCK_DB_KEY)
    if (!raw) {
      const initial = buatDataAwalMockOrders()
      localStorage.setItem(MOCK_DB_KEY, JSON.stringify(initial))
      return initial
    }
    return JSON.parse(raw) as MockStoredOrder[]
  } catch {
    return buatDataAwalMockOrders()
  }
}

function simpanMockOrders(orders: MockStoredOrder[]): void {
  try {
    localStorage.setItem(MOCK_DB_KEY, JSON.stringify(orders))
  } catch {
    // Abaikan jika penyimpanan penuh
  }
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function bacaFileKatalogMock(): Promise<KatalogResponse> {
  const res = await fetch('/data/katalog.mock.json')
  if (!res.ok) {
    throw buatError(500, 'katalog', PESAN_LAYANAN_BERMASALAH)
  }
  return (await res.json()) as KatalogResponse
}

async function mockRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  await delay(220)
  const method = (options.method || 'GET').toUpperCase()
  const [pathname, rawQuery] = path.split('?')
  const searchParams = new URLSearchParams(rawQuery || '')

  // 1. GET /katalog (opsional ?kategori=...)
  if (method === 'GET' && pathname === '/katalog') {
    const katalog = await bacaFileKatalogMock()
    const kategoriFilter = searchParams.get('kategori')?.trim()
    if (kategoriFilter) {
      return {
        kategori: katalog.kategori,
        paket: katalog.paket.filter((p) => p.kategori === kategoriFilter),
        produk: katalog.produk.filter((pr) => pr.kategori === kategoriFilter),
      } as unknown as T
    }
    return katalog as unknown as T
  }

  // 2. GET /paket/{id}
  const matchPaket = pathname.match(/^\/paket\/(\d+)$/)
  if (method === 'GET' && matchPaket) {
    const id = Number(matchPaket[1])
    const katalog = await bacaFileKatalogMock()
    const paket = katalog.paket.find((p) => p.id === id)
    if (!paket) {
      throw buatError(404, 'paket', 'Paket tidak ditemukan')
    }
    const detail: PaketDetailResponse = {
      id: paket.id,
      kategori: paket.kategori,
      nama: paket.nama,
      deskripsi: paket.deskripsi,
      fasilitas: paket.fasilitas ?? null,
      layanan: paket.layanan ?? null,
      harga: paket.harga,
      kursi: paket.kursi ?? null,
      gambar_url: paket.gambar_url,
      tersedia: paket.tersedia,
      isi: DETAIL_ISI_PAKET[paket.id] || [],
    }
    return detail as unknown as T
  }

  // 3. POST /pesanan
  if (method === 'POST' && pathname === '/pesanan') {
    const body = JSON.parse(String(options.body || '{}')) as Omit<
      PesananRequest,
      'items'
    > & {
      items: Array<{
        tipe: 'paket' | 'produk'
        id: number
        jumlah?: number
        qty?: number
      }>
    }
    const orders = bacaMockOrders()

    // Pencegahan pesanan ganda berbasis kode_referensi (idempoten)
    const sudahAda = orders.find((o) => o.kode_referensi === body.kode_referensi)
    if (sudahAda) {
      const dupResp: PesananCreatedResponse = {
        nomor_pesanan: sudahAda.nomor_pesanan,
        status_pesanan: sudahAda.status_pesanan,
        total_biaya: sudahAda.total_biaya,
        nominal_dp: sudahAda.nominal_dp,
        sisa_tagihan: sudahAda.sisa_tagihan,
      }
      return dupResp as unknown as T
    }

    if (!body.nama || !body.nama.trim()) {
      throw buatError(422, 'nama', 'Nama pemesan wajib diisi')
    }
    const waBersih = bersihWA(body.nomor_whatsapp || '')
    if (!apakahWAValid(waBersih)) {
      throw buatError(
        422,
        'nomor_whatsapp',
        'Nomor WhatsApp harus diawali 08 dan terdiri dari 10–13 digit angka'
      )
    }
    if (!body.tanggal_belum_pasti && !body.tanggal_acara) {
      throw buatError(
        422,
        'tanggal_acara',
        'Tanggal acara wajib diisi atau centang opsi Tanggal belum pasti'
      )
    }
    if (!body.lokasi_acara || !body.lokasi_acara.trim()) {
      throw buatError(422, 'lokasi_acara', 'Lokasi acara wajib diisi')
    }
    if (!body.kebutuhan_acara || !body.kebutuhan_acara.trim()) {
      throw buatError(422, 'kebutuhan_acara', 'Kebutuhan acara wajib diisi')
    }
    if (!Array.isArray(body.items) || body.items.length === 0) {
      throw buatError(422, 'items', 'Keranjang pemesanan masih kosong')
    }

    const katalog = await bacaFileKatalogMock()
    const resolvedItems = body.items.map((reqItem) => {
      const jumlah = Math.max(
        1,
        Number(reqItem.jumlah ?? reqItem.qty) || 1
      )
      if (reqItem.tipe === 'paket') {
        const p = katalog.paket.find((x) => x.id === reqItem.id)
        if (!p || !p.tersedia) {
          throw buatError(422, 'items', 'Terdapat paket yang sudah tidak tersedia')
        }
        return {
          nama: p.nama,
          jenis_item: 'Paket',
          jumlah,
          qty: jumlah,
          harga_satuan: p.harga,
          subtotal: p.harga * jumlah,
        }
      }
      const prod = katalog.produk.find((x) => x.id === reqItem.id)
      if (!prod || !prod.tersedia) {
        throw buatError(422, 'items', 'Terdapat layanan satuan yang tidak tersedia')
      }
      return {
        nama: prod.nama,
        jenis_item: 'Produk',
        jumlah,
        qty: jumlah,
        harga_satuan: prod.harga,
        subtotal: prod.harga * jumlah,
      }
    })

    const totalBiaya = resolvedItems.reduce((sum, i) => sum + i.subtotal, 0)
    const nominalDp = Math.round(totalBiaya * 0.5)
    const sisaTagihan = totalBiaya - nominalDp

    const urutanBaru =
      orders.filter((o) => !o.kode_referensi.startsWith('seed-')).length + 1
    const nomorPesanan = `RP-2026-${String(urutanBaru).padStart(3, '0')}`
    const statusAwal = body.tanggal_belum_pasti
      ? 'Menunggu Konfirmasi Tanggal'
      : 'Menunggu Validasi'

    const newOrder: MockStoredOrder = {
      kode_referensi: body.kode_referensi,
      nomor_pesanan: nomorPesanan,
      nama: body.nama.trim(),
      nomor_whatsapp: waBersih,
      tanggal_acara: body.tanggal_belum_pasti ? null : body.tanggal_acara,
      tanggal_belum_pasti: Boolean(body.tanggal_belum_pasti),
      lokasi_acara: body.lokasi_acara.trim(),
      kebutuhan_acara: body.kebutuhan_acara.trim(),
      items: resolvedItems,
      status_pesanan: statusAwal,
      status_dp: 'Belum Dapat Dibayar',
      status_pelunasan: 'Belum Lunas',
      total_biaya: totalBiaya,
      nominal_dp: nominalDp,
      sisa_tagihan: sisaTagihan,
      alasan_status: null,
      alasan_penolakan: null,
      instruksi_pembayaran: null,
      rekening_tujuan: [],
      dapat_unggah_dp: false,
      dapat_unggah_pelunasan: false,
      invoice_terbit: false,
      total_dibayar: 0,
      status_pembayaran_invoice: 'Menunggu Pembayaran DP',
    }

    simpanMockOrders([newOrder, ...orders])

    const created: PesananCreatedResponse = {
      nomor_pesanan: newOrder.nomor_pesanan,
      status_pesanan: newOrder.status_pesanan,
      total_biaya: newOrder.total_biaya,
      nominal_dp: newOrder.nominal_dp,
      sisa_tagihan: newOrder.sisa_tagihan,
    }
    return created as unknown as T
  }

  // 4. POST /pesanan/akses
  if (method === 'POST' && pathname === '/pesanan/akses') {
    const body = JSON.parse(String(options.body || '{}')) as PesananAksesRequest
    const nomor = (body.nomor_pesanan || '').trim().toUpperCase()
    const wa = bersihWA(body.nomor_whatsapp || '')
    const orders = bacaMockOrders()

    const found = orders.find(
      (o) => o.nomor_pesanan.toUpperCase() === nomor && o.nomor_whatsapp === wa
    )
    if (!found) {
      throw buatError(403, 'akses', 'Data akses tidak sesuai')
    }

    const bolehUnggah = found.dapat_unggah_dp || found.dapat_unggah_pelunasan
    const rekeningAktif =
      found.rekening_tujuan && found.rekening_tujuan.length > 0
        ? found.rekening_tujuan
        : REKENING_TUJUAN_AKTIF

    const resp: PesananAksesResponse = {
      nomor_pesanan: found.nomor_pesanan,
      nama: found.nama,
      tanggal_acara: found.tanggal_acara,
      tanggal_belum_pasti: found.tanggal_belum_pasti,
      lokasi_acara: found.lokasi_acara,
      kebutuhan_acara: found.kebutuhan_acara,
      items: found.items,
      status_pesanan: found.status_pesanan,
      status_dp: found.status_dp,
      status_pelunasan: found.status_pelunasan,
      total_biaya: found.total_biaya,
      nominal_dp: found.nominal_dp,
      sisa_tagihan: found.sisa_tagihan,
      alasan_status: found.alasan_status,
      alasan_penolakan: found.alasan_penolakan,
      instruksi_pembayaran: bolehUnggah ? found.instruksi_pembayaran : null,
      rekening_tujuan: bolehUnggah ? rekeningAktif : [],
      dapat_unggah_dp: found.dapat_unggah_dp,
      dapat_unggah_pelunasan: found.dapat_unggah_pelunasan,
    }
    return resp as unknown as T
  }

  // 5. POST /invoice
  if (method === 'POST' && pathname === '/invoice') {
    const body = JSON.parse(String(options.body || '{}')) as PesananAksesRequest
    const nomor = (body.nomor_pesanan || '').trim().toUpperCase()
    const wa = bersihWA(body.nomor_whatsapp || '')
    const orders = bacaMockOrders()

    const found = orders.find(
      (o) => o.nomor_pesanan.toUpperCase() === nomor && o.nomor_whatsapp === wa
    )
    if (!found) {
      throw buatError(403, 'akses', 'Data akses tidak sesuai')
    }
    if (!found.invoice_terbit) {
      throw buatError(409, 'invoice', 'Invoice belum diterbitkan')
    }

    const inv: InvoiceResponse = {
      nomor_invoice: `INV-${found.nomor_pesanan}`,
      nomor_pesanan: found.nomor_pesanan,
      nama: found.nama,
      tanggal_acara: found.tanggal_acara,
      items: found.items,
      total_harga: found.total_biaya,
      nominal_dp: found.nominal_dp,
      total_dibayar: found.total_dibayar,
      sisa_tagihan:
        found.status_pembayaran_invoice === 'Lunas'
          ? 0
          : found.total_biaya - found.nominal_dp,
      status_pembayaran: found.status_pembayaran_invoice,
    }
    return inv as unknown as T
  }

  // 6. POST /pembayaran/bukti
  if (method === 'POST' && pathname === '/pembayaran/bukti') {
    const formData = options.body as FormData
    const nomor = String(formData.get('nomor_pesanan') || '').trim().toUpperCase()
    const wa = bersihWA(String(formData.get('nomor_whatsapp') || ''))
    const jenis = String(formData.get('jenis') || '')
    const file = formData.get('file') as File | null

    const fileErr = validasiBerkasBukti(file)
    if (fileErr) {
      throw buatError(422, 'file', fileErr)
    }

    const orders = bacaMockOrders()
    const idx = orders.findIndex(
      (o) => o.nomor_pesanan.toUpperCase() === nomor && o.nomor_whatsapp === wa
    )
    if (idx === -1) {
      throw buatError(403, 'akses', 'Data akses tidak sesuai')
    }

    const target = { ...orders[idx] }

    if (jenis === 'DP') {
      if (!target.dapat_unggah_dp) {
        throw buatError(409, 'status', 'DP belum dapat dibayar')
      }
      target.status_dp = 'Menunggu Verifikasi'
      target.dapat_unggah_dp = false
      target.alasan_penolakan = null
    } else if (jenis === 'Pelunasan') {
      if (!target.dapat_unggah_pelunasan) {
        throw buatError(409, 'status', 'Pelunasan belum dapat dibayar')
      }
      target.status_pelunasan = 'Menunggu Verifikasi'
      target.dapat_unggah_pelunasan = false
      target.alasan_penolakan = null
    } else {
      throw buatError(422, 'jenis', 'Jenis pembayaran tidak valid')
    }

    orders[idx] = target
    simpanMockOrders(orders)
    return { status: 'Menunggu Verifikasi' } as unknown as T
  }

  throw buatError(404, 'endpoint', PESAN_LAYANAN_BERMASALAH)
}
