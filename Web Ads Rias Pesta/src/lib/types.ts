export interface KatalogPaket {
  id: number
  kategori: string
  nama: string
  deskripsi: string
  fasilitas?: string | null
  layanan?: string | null
  harga: number
  gambar_url: string | null
  kursi?: number | null
  tersedia: boolean
  lencana?: string | null
}

export interface KatalogProduk {
  id: number
  kategori: string
  nama: string
  deskripsi: string
  fasilitas?: string | null
  layanan?: string | null
  harga: number
  gambar_url: string | null
  tersedia: boolean
}

export interface KatalogResponse {
  kategori: string[]
  paket: KatalogPaket[]
  produk: KatalogProduk[]
}

export interface IsiPaketItem {
  kategori: string
  nama: string
  jumlah: number | null
  keterangan?: string | null
  spesifikasi?: string | null
}

export interface PaketDetailResponse {
  id: number
  kategori?: string
  nama: string
  deskripsi: string
  fasilitas?: string | null
  layanan?: string | null
  harga: number
  kursi?: number | null
  gambar_url: string | null
  tersedia: boolean
  isi: IsiPaketItem[]
}

export type CartItemType = 'paket' | 'produk'

export interface CartItem {
  tipe: CartItemType
  id: number
  nama: string
  kategoriLabel: string
  harga: number
  gambar_url: string | null
  jumlah: number
}

export interface PesananRequestItem {
  tipe: CartItemType
  id: number
  jumlah: number
}

export interface PesananRequest {
  kode_referensi: string
  nama: string
  nomor_whatsapp: string
  tanggal_acara: string | null
  tanggal_belum_pasti: boolean
  lokasi_acara: string
  kebutuhan_acara: string
  items: PesananRequestItem[]
}

export interface PesananCreatedResponse {
  nomor_pesanan: string
  status_pesanan: string
  total_biaya: number
  nominal_dp: number
  sisa_tagihan: number
}

export interface PesananAksesRequest {
  nomor_pesanan: string
  nomor_whatsapp: string
}

export interface PesananOrderItem {
  nama: string
  jenis_item?: string
  jumlah?: number
  qty?: number
  harga_satuan: number
  subtotal: number
}

export interface InstruksiPembayaran {
  bank?: string
  nama_bank?: string
  nomor_rekening: string
  atas_nama?: string
  nama_pemilik?: string
}

export interface PesananAksesResponse {
  nomor_pesanan: string
  nama: string
  tanggal_acara: string | null
  tanggal_belum_pasti: boolean
  lokasi_acara: string
  kebutuhan_acara?: string
  items: PesananOrderItem[]
  status_pesanan: string
  status_dp: string
  status_pelunasan: string
  total_biaya: number
  nominal_dp: number
  sisa_tagihan: number
  alasan_status: string | null
  alasan_penolakan: string | null
  instruksi_pembayaran: InstruksiPembayaran | null
  rekening_tujuan?: InstruksiPembayaran[]
  dapat_unggah_dp: boolean
  dapat_unggah_pelunasan: boolean
}

export interface InvoiceResponse {
  nomor_invoice: string
  nomor_pesanan: string
  nama: string
  tanggal_acara?: string | null
  items: PesananOrderItem[]
  total_harga: number
  nominal_dp: number
  total_dibayar: number
  sisa_tagihan: number
  status_pembayaran: string
}

export interface ApiErrorShape {
  status: number
  error: string
  pesan: string
}
