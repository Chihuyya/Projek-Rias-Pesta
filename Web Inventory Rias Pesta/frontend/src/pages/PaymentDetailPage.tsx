import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ArrowLeft, CheckCircle2, Expand, FileText, XCircle } from 'lucide-react'
import { Badge, Button, Card, Field, Modal, PageTitle, formatRupiah } from '../components/ui'
import { useToast } from '../components/Toast'
import { apiFetch, ApiError } from '../lib/api'
import type { Status } from '../types'

type PaymentDetail = {
  id: string
  nomorPesanan: string
  customer: string
  jenis: 'DP' | 'Pelunasan'
  nominal: number
  tanggalUnggah: string
  tanggalTransfer: string
  status: Status
  bukti: boolean
  formatBukti: string | null
  buktiUrl: string | null
  unggahanUlang: boolean
  pesananTervalidasi: boolean
  alasan: string | null
  pesanan: {
    nomor: string
    customer: string
    total: number
    sisa: number
    statusPesanan: Status
    paket: string
  }
}

export default function PaymentDetailPage() {
  const { id = '' } = useParams()
  const [payment, setPayment] = useState<PaymentDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [date, setDate] = useState('')
  const [dateError, setDateError] = useState('')
  const [rejectOpen, setRejectOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState('')
  const [large, setLarge] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const { showToast } = useToast()

  useEffect(() => {
    let cancelled = false
    apiFetch<{ data: PaymentDetail }>(`/admin-api/pembayaran/${encodeURIComponent(id)}`)
      .then((res) => {
        if (!cancelled) {
          setPayment(res.data)
          setDate(res.data.tanggalTransfer || '')
        }
      })
      .catch(() => {
        if (!cancelled) setPayment(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id])

  if (loading) return <p className="text-sm text-neutral-500">Memuat detail pembayaran...</p>
  if (!payment) return <Card>Pembayaran tidak ditemukan.</Card>

  const approve = async () => {
    if (!date) {
      setDateError('Tanggal pembayaran wajib diisi')
      return
    }

    setSubmitting(true)
    setDateError('')
    try {
      const res = await apiFetch<{ data: PaymentDetail; pesan: string }>(
        `/admin-api/pembayaran/${encodeURIComponent(payment.id)}/setujui`,
        {
          method: 'POST',
          body: JSON.stringify({ tanggal_pembayaran: date }),
        },
      )
      setPayment(res.data)
      showToast(res.pesan)
    } catch (error) {
      if (error instanceof ApiError && error.status === 422 && error.data.errors) {
        const errs = error.data.errors as Record<string, string>
        setDateError(errs.tanggal_pembayaran || errs.tanggal_transfer || error.message)
      } else {
        showToast(error instanceof ApiError ? error.message : 'Gagal memverifikasi pembayaran.', 'error')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const reject = async () => {
    if (!reason.trim()) {
      setReasonError('Alasan penolakan wajib diisi')
      return
    }

    setSubmitting(true)
    setReasonError('')
    try {
      const res = await apiFetch<{ data: PaymentDetail; pesan: string }>(
        `/admin-api/pembayaran/${encodeURIComponent(payment.id)}/tolak`,
        {
          method: 'POST',
          body: JSON.stringify({ alasan: reason }),
        },
      )
      setPayment(res.data)
      showToast(res.pesan, 'error')
      setRejectOpen(false)
      setReason('')
    } catch (error) {
      if (error instanceof ApiError && error.status === 422 && error.data.errors) {
        const errs = error.data.errors as Record<string, string>
        setReasonError(errs.alasan || error.message)
      } else {
        showToast(error instanceof ApiError ? error.message : 'Gagal menolak pembayaran.', 'error')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const blocked = !payment.pesananTervalidasi
  const isPdf = payment.formatBukti === 'PDF'

  return (
    <div>
      <PageTitle
        title={`Pembayaran ${payment.jenis}`}
        subtitle={payment.nomorPesanan}
        action={<Button variant="outlined" onClick={() => navigate('/pembayaran')}><ArrowLeft size={16} />Kembali</Button>}
      />
      {blocked && (
        <div className="mb-5 rounded-2xl border border-primary-100 bg-primary-50 p-4 font-semibold text-primary">
          Pesanan harus divalidasi terlebih dahulu
        </div>
      )}
      {!payment.bukti && (
        <div className="mb-5 rounded-2xl border border-neutral-200 bg-white p-4">
          <strong>Bukti pelunasan belum tersedia</strong>
          <p className="mt-1 text-sm text-neutral-500">
            Sisa tagihan {formatRupiah(payment.pesanan.sisa || payment.nominal)}. Status tetap Belum Lunas.
          </p>
        </div>
      )}
      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <h2 className="font-display text-xl font-semibold">Bukti transfer</h2>
          {payment.bukti && payment.buktiUrl ? (
            <div
              className={`mt-4 flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 bg-neutral-100 p-4 ${
                large ? 'fixed inset-6 z-50 bg-white shadow-2xl' : ''
              }`}
            >
              {isPdf ? (
                <div className="flex flex-col items-center text-center">
                  <FileText size={44} className="text-primary" />
                  <p className="mt-3 font-display text-lg font-semibold">Dokumen PDF Bukti Transfer</p>
                  <a href={payment.buktiUrl} target="_blank" rel="noreferrer" className="mt-4">
                    <Button variant="secondary">Buka PDF</Button>
                  </a>
                </div>
              ) : (
                <img
                  src={payment.buktiUrl}
                  alt={`Bukti ${payment.jenis} ${payment.nomorPesanan}`}
                  className={`rounded-xl object-contain ${large ? 'max-h-[75vh]' : 'max-h-72'}`}
                />
              )}
              {payment.unggahanUlang && (
                <span className="mt-3 rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary">Unggahan ulang</span>
              )}
              {!isPdf && (
                <Button className="mt-4" variant="outlined" onClick={() => setLarge(!large)}>
                  <Expand size={16} />{large ? 'Tutup' : 'Perbesar'}
                </Button>
              )}
            </div>
          ) : (
            <div className="mt-4 flex min-h-72 items-center justify-center rounded-2xl bg-neutral-100 text-sm text-neutral-500">
              Belum ada bukti yang diunggah
            </div>
          )}
        </Card>
        <div className="space-y-5">
          <Card>
            <h2 className="font-display text-xl font-semibold">Info Pesanan</h2>
            <div className="mt-4 space-y-3 text-sm">
              <Line label="Nomor" value={payment.pesanan.nomor} />
              <Line label="Customer" value={payment.pesanan.customer} />
              <Line label="Item" value={payment.pesanan.paket} />
              <Line label="Total" value={formatRupiah(payment.pesanan.total)} />
            </div>
          </Card>
          <Card>
            <h2 className="font-display text-xl font-semibold">Pembayaran</h2>
            <div className="mt-4 space-y-4">
              <Line label="Nominal seharusnya" value={formatRupiah(payment.nominal)} />
              <div className="flex items-center justify-between">
                <span className="text-sm text-neutral-500">Status</span>
                <Badge status={payment.status} />
              </div>
              {payment.alasan && (
                <div className="rounded-xl bg-error-50 p-3 text-sm text-error">
                  <strong>Alasan penolakan:</strong> {payment.alasan}
                </div>
              )}
              <Field
                label="Tanggal pembayaran"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.currentTarget.value)
                  setDateError('')
                }}
                error={dateError}
              />
            </div>
          </Card>
          <Card>
            <h2 className="font-display text-xl font-semibold">Aksi</h2>
            {!blocked && payment.bukti && payment.status === 'Menunggu Verifikasi' ? (
              <div className="mt-4 flex flex-wrap gap-3">
                <Button variant="green" onClick={approve} loading={submitting}><CheckCircle2 size={16} />Setujui Pembayaran</Button>
                <Button variant="danger" onClick={() => setRejectOpen(true)} disabled={submitting}><XCircle size={16} />Tolak Pembayaran</Button>
              </div>
            ) : (
              <p className="mt-3 text-sm text-neutral-500">Tidak ada aksi yang tersedia.</p>
            )}
          </Card>
        </div>
      </div>
      <Modal
        open={rejectOpen}
        title="Tolak Pembayaran"
        onClose={() => setRejectOpen(false)}
        footer={
          <>
            <Button variant="outlined" onClick={() => setRejectOpen(false)} disabled={submitting}>Batal</Button>
            <Button variant="danger" onClick={reject} loading={submitting}>Tolak Pembayaran</Button>
          </>
        }
      >
        <Field label="Alasan penolakan" multiline value={reason} onChange={(e) => setReason(e.currentTarget.value)} error={reasonError} />
      </Modal>
    </div>
  )
}

function Line({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between gap-4"><span className="text-neutral-500">{label}</span><strong className="text-right">{value}</strong></div>
}
