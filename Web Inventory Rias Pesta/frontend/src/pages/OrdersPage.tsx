import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Eye } from 'lucide-react'
import { Badge, Button, Chips, Empty, Field, PageTitle, Pagination, Table, formatRupiah } from '../components/ui'
import { useToast } from '../components/Toast'
import { apiFetch, ApiError } from '../lib/api'
import type { Status } from '../types'

type OrderListItem = {
  nomor: string
  customer: string
  tanggal: string | null
  tanggal_tampil: string | null
  total: number
  statusPesanan: Status
  statusDp: Status
  statusPelunasan: Status
}

const statuses = [
  'Semua',
  'Menunggu Validasi',
  'Menunggu Konfirmasi Tanggal',
  'Tervalidasi',
  'Perlu Klarifikasi',
  'Ditolak',
  'DP Terbayar',
  'Acara Selesai',
]

export default function OrdersPage() {
  const [items, setItems] = useState<OrderListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('Semua')
  const { showToast } = useToast()

  useEffect(() => {
    let cancelled = false
    const fetchOrders = (initial = false) => {
      if (!initial && document.visibilityState === 'hidden') return
      apiFetch<{ data: OrderListItem[] }>('/admin-api/pesanan')
        .then((res) => {
          if (!cancelled) setItems(res.data)
        })
        .catch((error) => {
          if (!cancelled && initial) {
            showToast(error instanceof ApiError ? error.message : 'Gagal memuat daftar pesanan.', 'error')
          }
        })
        .finally(() => {
          if (!cancelled && initial) setLoading(false)
        })
    }

    fetchOrders(true)
    const timer = window.setInterval(() => fetchOrders(false), 5000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') fetchOrders(false)
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      cancelled = true
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [showToast])

  const filtered = useMemo(
    () =>
      items.filter(
        (item) =>
          `${item.nomor} ${item.customer}`.toLowerCase().includes(query.toLowerCase()) &&
          (status === 'Semua' || item.statusPesanan === status),
      ),
    [items, query, status],
  )

  return (
    <div>
      <PageTitle title="Pesanan" subtitle="Tinjau dan kelola alur setiap pesanan customer." />
      <div className="mb-4 space-y-4">
        <div className="max-w-md">
          <Field label="Pencarian nomor atau nama" value={query} onChange={(e) => setQuery(e.currentTarget.value)} placeholder="Cari pesanan..." />
        </div>
        <Chips items={statuses} active={status} onChange={setStatus} />
      </div>
      {loading ? (
        <p className="text-sm text-neutral-500">Memuat data pesanan...</p>
      ) : filtered.length ? (
        <>
          <Table headers={['Nomor Pesanan', 'Customer', 'Tanggal Acara', 'Total', 'Status Pesanan', 'Status DP', 'Status Pelunasan', 'Aksi']}>
            {filtered.map((item) => (
              <tr key={item.nomor}>
                <td className="px-4 py-4 font-semibold">{item.nomor}</td>
                <td className="px-4 py-4">{item.customer}</td>
                <td className="px-4 py-4">{item.tanggal_tampil || 'Belum pasti'}</td>
                <td className="px-4 py-4">{formatRupiah(item.total)}</td>
                <td className="px-4 py-4"><Badge status={item.statusPesanan} /></td>
                <td className="px-4 py-4"><Badge status={item.statusDp} /></td>
                <td className="px-4 py-4"><Badge status={item.statusPelunasan} /></td>
                <td className="px-4 py-4">
                  <Link to={`/pesanan/${item.nomor}`}>
                    <Button variant="outlined"><Eye size={15} />Lihat</Button>
                  </Link>
                </td>
              </tr>
            ))}
          </Table>
          <Pagination />
        </>
      ) : (
        <Empty title="Pesanan tidak ditemukan" />
      )}
    </div>
  )
}
