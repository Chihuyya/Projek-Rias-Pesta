import type { CartItem } from './types'

const CART_STORAGE_KEY = 'rias_pesta_cart_v1'

export function bacaKeranjang(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map((item) => ({
      tipe: item.tipe === 'paket' ? 'paket' : 'produk',
      id: Number(item.id),
      nama: String(item.nama || ''),
      kategoriLabel: String(item.kategoriLabel || ''),
      harga: Number(item.harga) || 0,
      gambar_url: item.gambar_url ?? null,
      jumlah: Math.max(1, Number(item.jumlah ?? item.qty) || 1),
    }))
  } catch {
    return []
  }
}

export function simpanKeranjang(items: CartItem[]): void {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  } catch {
    // Abaikan jika penyimpanan browser penuh
  }
}

export function tambahKeKeranjang(
  current: CartItem[],
  incoming: Omit<CartItem, 'jumlah'>
): { items: CartItem[]; status: 'added' | 'incremented' } {
  const idx = current.findIndex(
    (i) => i.tipe === incoming.tipe && i.id === incoming.id
  )

  if (idx !== -1) {
    const next = [...current]
    next[idx] = { ...next[idx], jumlah: next[idx].jumlah + 1 }
    simpanKeranjang(next)
    return { items: next, status: 'incremented' }
  }

  const next: CartItem[] = [...current, { ...incoming, jumlah: 1 }]
  simpanKeranjang(next)
  return { items: next, status: 'added' }
}

export function ubahJumlahItem(
  current: CartItem[],
  tipe: CartItem['tipe'],
  id: number,
  delta: number
): CartItem[] {
  const next = current
    .map((item) => {
      if (item.tipe === tipe && item.id === id) {
        const nextQty = item.jumlah + delta
        return nextQty > 0 ? { ...item, jumlah: nextQty } : null
      }
      return item
    })
    .filter((x): x is CartItem => x !== null)

  simpanKeranjang(next)
  return next
}

export function hapusDariKeranjang(
  current: CartItem[],
  tipe: CartItem['tipe'],
  id: number
): CartItem[] {
  const next = current.filter(
    (item) => !(item.tipe === tipe && item.id === id)
  )
  simpanKeranjang(next)
  return next
}

export function kosongkanKeranjang(): CartItem[] {
  simpanKeranjang([])
  return []
}

export function hitungRingkasanKeranjang(items: CartItem[]) {
  const totalEstimasi = items.reduce(
    (acc, item) => acc + item.harga * item.jumlah,
    0
  )
  const estimasiDP = Math.round(totalEstimasi * 0.5)
  const sisaPelunasan = totalEstimasi - estimasiDP
  const totalUnit = items.reduce((acc, item) => acc + item.jumlah, 0)
  return { totalEstimasi, estimasiDP, sisaPelunasan, totalUnit }
}
