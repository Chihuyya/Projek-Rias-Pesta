import { CONFIG } from './config'
import type { KatalogPaket, KatalogProduk } from './types'

export type AppRoute =
  | 'beranda'
  | 'katalog'
  | 'katalog-kosong'
  | 'detail-paket'
  | 'keranjang'
  | 'data-acara'
  | 'pesanan-berhasil'
  | 'cek-pesanan'
  | 'rincian-dp'
  | 'pelunasan'
  | 'invoice'
  | 'galeri'
  | 'status-pembayaran'
  | 'inv-daftar'
  | 'inv-tambah'
  | 'inv-ubah'
  | 'inv-nonaktifkan'

export type SelectedCatalogItem =
  | { tipe: 'paket'; paket: KatalogPaket }
  | { tipe: 'produk'; produk: KatalogProduk }

export interface WireframeOrderItem {
  nama: string
  satuan: 'paket' | 'busana'
  harga: number
  qty: number
}

export type WireframeOrderStage =
  | 'menunggu-validasi'
  | 'menunggu-konfirmasi-tanggal'
  | 'menunggu-dp'
  | 'menunggu-verifikasi-dp'
  | 'pelunasan'
  | 'lunas'

export interface WireframeOrder {
  nomor: string
  invoiceNomor: string
  namaPemesan: string
  whatsapp: string
  tanggalAcara: string
  tanggalBelumPasti: boolean
  lokasi: string
  kebutuhan: string
  items: WireframeOrderItem[]
  stage: WireframeOrderStage
  dpBuktiNama?: string
  dpBuktiUkuran?: string
  dpTanggalTerkirim?: string
  dpTanggalVerifikasi?: string
  pelunasanBuktiNama?: string
  pelunasanTanggalVerifikasi?: string
  tanggalInvoice?: string
}

export interface RekeningItem {
  id: string
  bank: string
  nomorRekening: string
  namaPemilik: string
  aktif: boolean
}

export const ASSETS = {
  houseWedding: '/assets/c446f987bb9fe0e2.png',
  weddingGedung: '/assets/579a84401cdf7fbb.png',
  kebayaIvory: '/assets/14c60e6d74f41945.png',
  pasanganPengantin: '/assets/f81cf3430f0e54de.png',
} as const

export const WHATSAPP_ADMIN_URL =
  'https://wa.me/6281234567890?text=Halo%20Rias%20Pesta%2C%20saya%20ingin%20berkonsultasi%20mengenai%20layanan%20pernikahan.'

export function formatRpWireframe(amount: number): string {
  const formatted = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return `Rp${formatted}`
}

export function hitungTotalItems(
  items: Array<{ harga: number; qty: number }>
): {
  total: number
  dp: number
  pelunasan: number
} {
  const total = items.reduce((sum, item) => sum + item.harga * item.qty, 0)
  const dp = Math.round(total * 0.5)
  const pelunasan = total - dp
  return { total, dp, pelunasan }
}

export function formatFileSizeId(bytes: number): string {
  const mb = bytes / (1024 * 1024)
  return `${mb.toFixed(1).replace('.', ',')} MB`
}

export function formatTanggalIndo(date: Date): string {
  const bulan = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ]
  return `${date.getDate()} ${bulan[date.getMonth()]} ${date.getFullYear()}`
}

export function getGambarFallback(kategori?: string): string {
  if (!kategori) return ASSETS.houseWedding
  const k = kategori.toLowerCase()
  if (k.includes('gedung')) return ASSETS.weddingGedung
  if (k.includes('baju') || k.includes('busana')) return ASSETS.kebayaIvory
  if (k.includes('photo') || k.includes('video')) return ASSETS.pasanganPengantin
  return ASSETS.houseWedding
}

export function resolveGambarUrl(
  url: string | null | undefined,
  kategori?: string
): string {
  const trimmed = url?.trim()
  if (!trimmed) return getGambarFallback(kategori)
  if (/^(https?:|data:|blob:)/i.test(trimmed)) return trimmed
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/data/')) {
    return trimmed
  }
  const backendOrigin = CONFIG.API_BASE.replace(/\/api\/?$/, '')
  return `${backendOrigin}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`
}
