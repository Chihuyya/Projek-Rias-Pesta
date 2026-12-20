// Pembersih nomor WhatsApp menjadi format standar 08xxxxxxxxxx
export function bersihWA(v: string): string {
  let s = v.trim().replace(/[\s\-().]/g, '')
  if (s.startsWith('+62')) s = '0' + s.slice(3)
  else if (s.startsWith('62')) s = '0' + s.slice(2)
  else if (s.startsWith('8')) s = '0' + s
  return s
}

export function apakahWAValid(v: string): boolean {
  const bersih = bersihWA(v)
  return /^08[0-9]{8,11}$/.test(bersih)
}

// Pembuat kode unik (kode_referensi) di browser untuk mencegah pesanan ganda
export function buatKodeReferensi(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  // Cadangan apabila dibuka pada konteks non-HTTPS lokal
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

// Validasi berkas bukti bayar sebelum dikirim (JPG, JPEG, PNG, PDF, maks 5 MB)
const TIPE_BERKAS_VALID = ['image/jpeg', 'image/png', 'application/pdf']
const EKSTENSI_BERKAS_VALID = ['jpg', 'jpeg', 'png', 'pdf']
const BATAS_UKURAN_BERKAS = 5 * 1024 * 1024

export function validasiBerkasBukti(file: File | null | undefined): string | null {
  if (!file) {
    return 'Silakan pilih berkas bukti pembayaran terlebih dahulu'
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || ''
  const mimeValid = file.type ? TIPE_BERKAS_VALID.includes(file.type) : false
  if (!mimeValid && !EKSTENSI_BERKAS_VALID.includes(ext)) {
    return 'Format harus JPG, JPEG, PNG, atau PDF'
  }
  if (file.size > BATAS_UKURAN_BERKAS) {
    return 'Ukuran file melebihi 5 MB'
  }
  return null
}

export function getRekeningBank(rek: {
  bank?: string
  nama_bank?: string
}): string {
  return rek.nama_bank || rek.bank || '-'
}

export function getRekeningPemilik(rek: {
  atas_nama?: string
  nama_pemilik?: string
}): string {
  return rek.atas_nama || rek.nama_pemilik || '-'
}

export function getOrderItemJumlah(item: {
  jumlah?: number
  qty?: number
}): number {
  return item.jumlah ?? item.qty ?? 1
}

export function formatRupiah(nominal: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(nominal)
}

export function formatTanggalIndonesia(tanggalIso: string | null | undefined, belumPasti?: boolean): string {
  if (belumPasti || !tanggalIso) {
    return 'Tanggal belum pasti (menunggu konfirmasi)'
  }
  const parsed = new Date(`${tanggalIso}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return tanggalIso
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed)
}

export type StatusColorGroup = 'neutral' | 'tertiary' | 'primary' | 'error'

// Pemetaan warna status yang seragam di Web 1 dan Web 2 (Lampiran halaman 2 & 9)
export function getStatusColorGroup(status: string): StatusColorGroup {
  const normalized = status.trim()

  if (normalized === 'Ditolak') {
    return 'error'
  }

  if (normalized === 'Perlu Klarifikasi') {
    return 'primary'
  }

  const berhasilList = [
    'Tervalidasi',
    'DP Terbayar',
    'Terverifikasi',
    'DP Terverifikasi',
    'Acara Selesai',
    'Lunas',
  ]
  if (berhasilList.includes(normalized)) {
    return 'tertiary'
  }

  // Kelompok Menunggu:
  // Menunggu Validasi, Menunggu Konfirmasi Tanggal, Menunggu Pembayaran DP,
  // Menunggu Verifikasi, Belum Lunas, Belum Dapat Dibayar
  return 'neutral'
}
