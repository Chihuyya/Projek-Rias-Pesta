import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowLeft, CalendarCheck, CheckCircle2, ExternalLink, MessageCircle, XCircle } from 'lucide-react'
import { Badge, Button, Card, Field, Modal, PageTitle, formatRupiah } from '../components/ui'
import { useToast } from '../components/Toast'
import { apiFetch, ApiError } from '../lib/api'
import type { Status } from '../types'

type OrderDetail = {
  nomor: string
  customer: string
  whatsapp: string
  tanggal: string | null
  tanggal_tampil: string | null
  lokasi: string
  kebutuhan: string
  total: number
  nominal_dp: number
  sisa_tagihan: number
  statusPesanan: Status
  statusDp: Status
  statusPelunasan: Status
  alasan: string | null
  items: { nama: string; jumlah?: number; qty?: number; harga_satuan: number; subtotal: number }[]
  invoice: { nomor: string; status: Status; totalDibayar: number; sisa: number } | null
  rekening: string | null
  id_pembayaran_pelunasan: number | null
}

type Action = 'validate' | 'clarify' | 'reject' | 'finish' | null

export default function OrderDetailPage() {
  const { nomor = '' } = useParams()
  const [order, setOrder] = useState<OrderDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [action, setAction] = useState<Action>(null)
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState('')
  const [date, setDate] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const { showToast } = useToast()

  useEffect(() => {
    let cancelled = false
    const fetchOrder = (initial = false) => {
      if (!initial && document.visibilityState === 'hidden') return
      apiFetch<{ data: OrderDetail }>(`/admin-api/pesanan/${encodeURIComponent(nomor)}`)
        .then((res) => {
          if (!cancelled) {
            setOrder(res.data)
            if (initial) setDate(res.data.tanggal || '')
          }
        })
        .catch(() => {
          if (!cancelled && initial) setOrder(null)
        })
        .finally(() => {
          if (!cancelled && initial) setLoading(false)
        })
    }

    fetchOrder(true)
    const timer = window.setInterval(() => fetchOrder(false), 5000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') fetchOrder(false)
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      cancelled = true
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [nomor])

  if (loading) return <p className="text-sm text-neutral-500">Memuat detail pesanan...</p>
  if (!order) return <Card>Pesanan tidak ditemukan.</Card>

  const confirm = async () => {
    if ((action === 'clarify' || action === 'reject') && !reason.trim()) {
      setReasonError('Alasan wajib diisi')
      return
    }

    setSubmitting(true)
    try {
      let res: { data: OrderDetail; pesan: string } | undefined
      if (action === 'validate') {
        res = await apiFetch(`/admin-api/pesanan/${encodeURIComponent(order.nomor)}/validasi`, { method: 'POST' })
      } else if (action === 'clarify') {
        res = await apiFetch(`/admin-api/pesanan/${encodeURIComponent(order.nomor)}/klarifikasi`, {
          method: 'POST',
          body: JSON.stringify({ alasan: reason }),
        })
      } else if (action === 'reject') {
        res = await apiFetch(`/admin-api/pesanan/${encodeURIComponent(order.nomor)}/tolak`, {
          method: 'POST',
          body: JSON.stringify({ alasan: reason }),
        })
      } else if (action === 'finish') {
        res = await apiFetch(`/admin-api/pesanan/${encodeURIComponent(order.nomor)}/acara-selesai`, { method: 'POST' })
      }

      if (res) {
        setOrder(res.data)
        showToast(res.pesan)
      }
      setAction(null)
      setReason('')
      setReasonError('')
    } catch (error) {
      if (error instanceof ApiError && error.status === 422 && error.data.errors) {
        const errs = error.data.errors as Record<string, string>
        setReasonError(errs.alasan || error.message)
      } else {
        showToast(error instanceof ApiError ? error.message : 'Gagal memperbarui pesanan.', 'error')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const saveDate = async () => {
    if (!date) return
    setSubmitting(true)
    try {
      const res = await apiFetch<{ data: OrderDetail; pesan: string }>(
        `/admin-api/pesanan/${encodeURIComponent(order.nomor)}/tanggal`,
        {
          method: 'PATCH',
          body: JSON.stringify({ tanggal_acara: date }),
        },
      )
      setOrder(res.data)
      showToast(res.pesan)
    } catch (error) {
      showToast(error instanceof ApiError ? error.message : 'Gagal menyimpan tanggal acara.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <PageTitle
        title={order.nomor}
        subtitle="Detail pesanan customer"
        action={<Button variant="outlined" onClick={() => navigate('/pesanan')}><ArrowLeft size={16} />Kembali</Button>}
      />
      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="font-display text-xl font-semibold">Customer</h2>
          <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <Info label="Nama" value={order.customer} />
            <Info label="WhatsApp" value={order.whatsapp} />
          </dl>
          <a
            href={`https://wa.me/62${order.whatsapp.replace(/\D/g, '').slice(1)}`}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-block"
          >
            <Button variant="outlined"><MessageCircle size={16} />Hubungi WhatsApp</Button>
          </a>
        </Card>
        <Card>
          <h2 className="font-display text-xl font-semibold">Acara</h2>
          <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <Info label="Tanggal" value={order.tanggal_tampil || 'Belum pasti'} />
            <Info label="Lokasi" value={order.lokasi} />
            <Info label="Kebutuhan" value={order.kebutuhan} />
          </dl>
          {order.statusPesanan === 'Menunggu Konfirmasi Tanggal' && (
            <div className="mt-5 flex items-end gap-2">
              <div className="flex-1">
                <Field label="Tanggal acara" type="date" value={date} onChange={(e) => setDate(e.currentTarget.value)} />
              </div>
              <Button onClick={saveDate} disabled={!date || submitting}>Simpan Tanggal</Button>
            </div>
          )}
        </Card>
        <Card className="xl:col-span-2">
          <h2 className="font-display text-xl font-semibold">Item pesanan</h2>
          <div className="mt-4 overflow-hidden rounded-xl border border-neutral-200">
            <div className="grid grid-cols-[1fr_auto_auto_auto] gap-4 bg-neutral-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">
              <span>Nama</span><span>Jumlah</span><span>Harga</span><span>Subtotal</span>
            </div>
            {order.items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-[1fr_auto_auto_auto] gap-4 border-t border-neutral-100 px-4 py-4 text-sm">
                <strong>{item.nama}</strong>
                <span>{item.jumlah ?? item.qty}</span>
                <span>{formatRupiah(item.harga_satuan)}</span>
                <span>{formatRupiah(item.subtotal)}</span>
              </div>
            ))}
          </div>
          <div className="ml-auto mt-4 max-w-sm space-y-2 text-sm">
            <Amount label="Total" value={order.total} bold />
            <Amount label="DP 50%" value={order.nominal_dp} />
            <Amount label="Sisa 50%" value={order.sisa_tagihan} />
          </div>
        </Card>
        <Card>
          <h2 className="font-display text-xl font-semibold">Status</h2>
          <div className="mt-4 space-y-3">
            <StatusLine label="Pesanan" value={order.statusPesanan} />
            <StatusLine label="DP" value={order.statusDp} />
            <StatusLine label="Pelunasan" value={order.statusPelunasan} />
            {order.alasan && (
              <div className="rounded-xl bg-primary-50 p-3 text-sm text-primary">
                <strong>Alasan:</strong> {order.alasan}
              </div>
            )}
          </div>
        </Card>
        {order.invoice && (
          <Card>
            <h2 className="font-display text-xl font-semibold">Invoice</h2>
            <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <Info label="Nomor invoice" value={order.invoice.nomor} />
              <div>
                <dt className="text-neutral-500">Status</dt>
                <dd className="mt-1"><Badge status={order.invoice.status} /></dd>
              </div>
              <Info label="Total dibayar" value={formatRupiah(order.invoice.totalDibayar)} />
              <Info label="Sisa tagihan" value={formatRupiah(order.invoice.sisa)} />
            </dl>
            {order.statusPesanan === 'Tervalidasi' && order.rekening && (
              <div className="mt-4 rounded-xl bg-neutral-100 p-3 text-sm text-neutral-600">
                Nominal DP: <strong>{formatRupiah(order.nominal_dp)}</strong><br />
                Transfer ke {order.rekening}
              </div>
            )}
          </Card>
        )}
        <Card className="xl:col-span-2">
          <h2 className="font-display text-xl font-semibold">Aksi</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {['Menunggu Validasi', 'Perlu Klarifikasi'].includes(order.statusPesanan) && (
              <>
                <Button variant="green" onClick={() => setAction('validate')}><CheckCircle2 size={16} />Validasi Pesanan</Button>
                <Button variant="secondary" onClick={() => setAction('clarify')}>Perlu Klarifikasi</Button>
                <Button variant="danger" onClick={() => setAction('reject')}><XCircle size={16} />Tolak Pesanan</Button>
              </>
            )}
            {order.statusPesanan === 'Menunggu Konfirmasi Tanggal' && (
              <Button variant="green" disabled={!order.tanggal} onClick={() => setAction('validate')}>
                <CheckCircle2 size={16} />Validasi Pesanan
              </Button>
            )}
            {order.statusPesanan === 'DP Terbayar' && (
              <Button onClick={() => setAction('finish')}><CalendarCheck size={16} />Tandai Acara Selesai</Button>
            )}
            {order.statusPesanan === 'Acara Selesai' && (
              order.id_pembayaran_pelunasan ? (
                <Link to={`/pembayaran/${order.id_pembayaran_pelunasan}`}>
                  <Button><ExternalLink size={16} />Periksa Pembayaran</Button>
                </Link>
              ) : (
                <div className="rounded-xl bg-neutral-100 p-3 text-sm text-neutral-600">
                  Sisa tagihan: <strong>{formatRupiah(order.sisa_tagihan)}</strong> — bukti pelunasan belum tersedia.
                </div>
              )
            )}
            {['Tervalidasi', 'Ditolak'].includes(order.statusPesanan) && (
              <p className="text-sm text-neutral-500">Tidak ada aksi yang tersedia untuk status ini.</p>
            )}
          </div>
        </Card>
      </div>
      <Modal
        open={!!action}
        title={
          action === 'validate'
            ? 'Validasi Pesanan'
            : action === 'finish'
              ? 'Tandai Acara Selesai'
              : action === 'clarify'
                ? 'Perlu Klarifikasi'
                : 'Tolak Pesanan'
        }
        onClose={() => setAction(null)}
        footer={
          <>
            <Button variant="outlined" onClick={() => setAction(null)} disabled={submitting}>Batal</Button>
            <Button
              variant={action === 'reject' ? 'danger' : action === 'validate' ? 'green' : 'primary'}
              onClick={confirm}
              loading={submitting}
            >
              Konfirmasi
            </Button>
          </>
        }
      >
        {action === 'validate' && <p>Invoice akan diterbitkan otomatis dan customer dapat membayar DP.</p>}
        {action === 'finish' && <p>Pastikan acara sudah terlaksana. Customer akan dapat melakukan pelunasan.</p>}
        {(action === 'clarify' || action === 'reject') && (
          <Field label="Alasan" multiline value={reason} onChange={(e) => setReason(e.currentTarget.value)} error={reasonError} />
        )}
      </Modal>
    </div>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-neutral-500">{label}</dt><dd className="mt-1 font-semibold text-neutral-900">{value}</dd></div>
}
function Amount({ label, value, bold }: { label: string; value: number; bold?: boolean }) {
  return <div className={`flex justify-between ${bold ? 'border-b border-neutral-200 pb-2 font-bold' : ''}`}><span>{label}</span><span>{formatRupiah(value)}</span></div>
}
function StatusLine({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between gap-3"><span className="text-sm text-neutral-500">{label}</span><Badge status={value} /></div>
}
