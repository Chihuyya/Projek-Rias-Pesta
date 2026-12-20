export type Status =
  | 'Menunggu Validasi'
  | 'Menunggu Konfirmasi Tanggal'
  | 'Menunggu Pembayaran DP'
  | 'Menunggu Verifikasi'
  | 'Belum Lunas'
  | 'Belum Dapat Dibayar'
  | 'Tervalidasi'
  | 'DP Terbayar'
  | 'Terverifikasi'
  | 'Acara Selesai'
  | 'Lunas'
  | 'Aktif'
  | 'DP Terverifikasi'
  | 'Perlu Klarifikasi'
  | 'Ditolak'
  | 'Nonaktif'

export type Kategori = 'House Wedding' | 'Wedding Gedung' | 'Photo-Video' | 'Sewa Baju'
export type Kelompok = 'Dekorasi' | 'Tenda' | 'Attire & Makeup' | 'Include'

export interface Produk {
  id: string
  nama: string
  deskripsi: string
  kategori: Kategori
  harga: number
  fasilitas: string
  layanan: string
  status: 'Aktif' | 'Nonaktif'
  foto?: string
}

export interface IsiPaket {
  kelompok: Kelompok
  komponen: string
  jumlah: number
  keterangan: string
}

export interface Paket {
  id: string
  nama: string
  deskripsi: string
  harga: number
  kategori: Kategori
  fasilitas: string
  layanan: string
  status: 'Aktif' | 'Nonaktif'
  isi: IsiPaket[]
}

export interface Invoice {
  nomor: string
  status: Status
  totalDibayar: number
  sisa: number
}

export interface Pesanan {
  nomor: string
  customer: string
  whatsapp: string
  tanggal: string | null
  lokasi: string
  kebutuhan: string
  paket: string
  total: number
  statusPesanan: Status
  statusDp: Status
  statusPelunasan: Status
  alasan?: string
  invoice?: Invoice
}

export interface Pembayaran {
  id: string
  nomorPesanan: string
  customer: string
  jenis: 'DP' | 'Pelunasan'
  nominal: number
  tanggalUnggah: string
  tanggalTransfer: string
  status: Status
  bukti: boolean
  unggahanUlang?: boolean
  pesananTervalidasi: boolean
  alasan?: string
}

export interface Laporan {
  nomorPesanan: string
  customer: string
  tanggalAcara: string
  total: number
  dp: number
  pelunasan: number
  statusPembayaran: 'Belum Lunas' | 'Lunas'
  statusPesanan: Status
  transaksi: { tanggal: string; label: string }[]
}
