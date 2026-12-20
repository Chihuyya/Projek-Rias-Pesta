import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Eye } from 'lucide-react'
import { Badge, Button, Empty, PageTitle, Table, Tabs, formatRupiah } from '../components/ui'
import { useToast } from '../components/Toast'
import { apiFetch, ApiError } from '../lib/api'
import type { Status } from '../types'

type PaymentListItem = {
  id: string
  nomorPesanan: string
  customer: string
  jenis: 'DP' | 'Pelunasan'
  nominal: number
  tanggalUnggah: string
  status: Status
}

export default function PaymentsPage() {
  const [tab, setTab] = useState('DP')
  const [all, setAll] = useState<PaymentListItem[]>([])
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast()

  useEffect(() => {
    let cancelled = false
    const fetchPayments = (initial = false) => {
      if (!initial && document.visibilityState === 'hidden') return
      apiFetch<{ data: PaymentListItem[] }>('/admin-api/pembayaran')
        .then((res) => {
          if (!cancelled) setAll(res.data)
        })
        .catch((error) => {
          if (!cancelled && initial) {
            showToast(error instanceof ApiError ? error.message : 'Gagal memuat daftar pembayaran.', 'error')
          }
        })
        .finally(() => {
          if (!cancelled && initial) setLoading(false)
        })
    }

    fetchPayments(true)
    const timer = window.setInterval(() => fetchPayments(false), 5000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') fetchPayments(false)
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      cancelled = true
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [showToast])

  const rows = useMemo(
    () => all.filter((item) => item.jenis === tab && item.status === 'Menunggu Verifikasi'),
    [all, tab],
  )

  return (
    <div>
      <PageTitle title="Pembayaran" subtitle="Periksa bukti pembayaran DP dan pelunasan." />
      <Tabs
        active={tab}
        onChange={setTab}
        items={[
          {
            value: 'DP',
            label: 'DP',
            count: all.filter((x) => x.jenis === 'DP' && x.status === 'Menunggu Verifikasi').length,
          },
          {
            value: 'Pelunasan',
            label: 'Pelunasan',
            count: all.filter((x) => x.jenis === 'Pelunasan' && x.status === 'Menunggu Verifikasi').length,
          },
        ]}
      />
      <div className="mt-5">
        {loading ? (
          <p className="text-sm text-neutral-500">Memuat daftar pembayaran...</p>
        ) : rows.length ? (
          <Table headers={['Nomor Pesanan', 'Customer', 'Jenis', 'Nominal Seharusnya', 'Tanggal Unggah', 'Status', 'Aksi']}>
            {rows.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-4 font-semibold">{item.nomorPesanan}</td>
                <td className="px-4 py-4">{item.customer}</td>
                <td className="px-4 py-4">{item.jenis}</td>
                <td className="px-4 py-4">{formatRupiah(item.nominal)}</td>
                <td className="px-4 py-4">{item.tanggalUnggah || 'Belum tersedia'}</td>
                <td className="px-4 py-4"><Badge status={item.status} /></td>
                <td className="px-4 py-4">
                  <Link to={`/pembayaran/${item.id}`}>
                    <Button variant="outlined"><Eye size={15} />Periksa</Button>
                  </Link>
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <Empty title="Tidak ada pembayaran yang menunggu verifikasi" />
        )}
      </div>
    </div>
  )
}
