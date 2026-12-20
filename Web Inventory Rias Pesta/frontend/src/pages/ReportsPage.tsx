import { useCallback, useEffect, useState } from 'react'
import { Download, Filter } from 'lucide-react'
import { Badge, Button, Card, Empty, Field, PageTitle, Table, formatRupiah } from '../components/ui'
import { useToast } from '../components/Toast'
import { apiFetch, ApiError } from '../lib/api'
import type { Status } from '../types'

type LaporanRow = {
  nomorPesanan: string
  customer: string
  tanggalAcara: string
  total: number
  dp: number
  pelunasan: number
  statusPembayaran: Status
  statusPesanan: Status
  transaksi: { tanggal: string; label: string }[]
}

const orderStatuses = [
  'Semua',
  'Menunggu Validasi',
  'Menunggu Konfirmasi Tanggal',
  'Tervalidasi',
  'Perlu Klarifikasi',
  'Ditolak',
  'DP Terbayar',
  'Acara Selesai',
]

export default function ReportsPage() {
  const [draft, setDraft] = useState({ start: '', end: '', payment: 'Semua', order: 'Semua' })
  const [applied, setApplied] = useState(draft)
  const [rows, setRows] = useState<LaporanRow[]>([])
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast()

  const buildParams = useCallback((f: typeof draft) => {
    const params = new URLSearchParams()
    if (f.start) params.set('periode_mulai', f.start)
    if (f.end) params.set('periode_selesai', f.end)
    if (f.payment && f.payment !== 'Semua') params.set('status_pembayaran', f.payment)
    if (f.order && f.order !== 'Semua') params.set('status_pesanan', f.order)
    return params.toString()
  }, [])

  const loadLaporan = useCallback(
    async (f: typeof draft) => {
      setLoading(true)
      try {
        const qs = buildParams(f)
        const res = await apiFetch<{ data: LaporanRow[] }>(`/admin-api/laporan${qs ? `?${qs}` : ''}`)
        setRows(res.data)
      } catch (error) {
        showToast(error instanceof ApiError ? error.message : 'Gagal memuat laporan.', 'error')
      } finally {
        setLoading(false)
      }
    },
    [buildParams, showToast],
  )

  useEffect(() => {
    void loadLaporan(applied)
  }, [applied, loadLaporan])

  const set = (key: keyof typeof draft, value: string) => setDraft((prev) => ({ ...prev, [key]: value }))

  const downloadPdf = () => {
    const qs = buildParams(applied)
    window.open(`/admin-api/laporan/pdf${qs ? `?${qs}` : ''}`, '_blank', 'noopener')
    showToast('Mengunduh laporan PDF')
  }

  return (
    <div>
      <PageTitle title="Laporan Transaksi" subtitle="Filter berdasarkan tanggal pembayaran (saat disetujui Administrator) atau status transaksi." />
      <Card className="mb-5">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Field label="Tanggal mulai" type="date" value={draft.start} onChange={(e) => set('start', e.currentTarget.value)} />
          <Field label="Tanggal selesai" type="date" value={draft.end} onChange={(e) => set('end', e.currentTarget.value)} />
          <Field
            label="Status Pembayaran"
            value={draft.payment}
            onChange={(e) => set('payment', e.currentTarget.value)}
            options={['Semua', 'Belum Lunas', 'DP Terverifikasi', 'Lunas'].map((x) => ({ label: x, value: x }))}
          />
          <Field
            label="Status Pesanan"
            value={draft.order}
            onChange={(e) => set('order', e.currentTarget.value)}
            options={orderStatuses.map((x) => ({ label: x, value: x }))}
          />
        </div>
        <div className="mt-5 flex flex-wrap justify-end gap-3">
          <Button variant="outlined" onClick={downloadPdf}><Download size={16} />Unduh PDF</Button>
          <Button onClick={() => setApplied(draft)}><Filter size={16} />Tampilkan</Button>
        </div>
      </Card>
      {loading ? (
        <p className="text-sm text-neutral-500">Memuat laporan transaksi...</p>
      ) : rows.length ? (
        <Table
          headers={[
            'Nomor Pesanan',
            'Nama Customer',
            'Tanggal Acara',
            'Total Biaya',
            'Nominal DP',
            'Nominal Pelunasan',
            'Status Pembayaran',
            'Status Pesanan',
            'Tanggal Transaksi',
          ]}
        >
          {rows.map((item) => (
            <tr key={item.nomorPesanan}>
              <td className="px-4 py-4 font-semibold">{item.nomorPesanan}</td>
              <td className="px-4 py-4">{item.customer}</td>
              <td className="px-4 py-4">{item.tanggalAcara}</td>
              <td className="px-4 py-4">{formatRupiah(item.total)}</td>
              <td className="px-4 py-4">{formatRupiah(item.dp)}</td>
              <td className="px-4 py-4">{formatRupiah(item.pelunasan)}</td>
              <td className="px-4 py-4"><Badge status={item.statusPembayaran} /></td>
              <td className="px-4 py-4"><Badge status={item.statusPesanan} /></td>
              <td className="max-w-55 px-4 py-4 text-neutral-500">{item.transaksi.map((tx) => tx.label).join(', ')}</td>
            </tr>
          ))}
        </Table>
      ) : (
        <Empty title="Tidak ada transaksi pada periode yang dipilih." />
      )}
    </div>
  )
}
