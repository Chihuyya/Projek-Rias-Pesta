import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ArrowLeft, Save } from 'lucide-react'
import { Button, Card, Field, PageTitle } from '../components/ui'
import { useToast } from '../components/Toast'
import { apiFetch, ApiError } from '../lib/api'
import type { RekeningItem } from './RekeningPage'

export default function RekeningFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const [namaBank, setNamaBank] = useState('')
  const [nomorRekening, setNomorRekening] = useState('')
  const [namaPemilik, setNamaPemilik] = useState('')
  const [status, setStatus] = useState<'Aktif' | 'Nonaktif'>('Aktif')
  const [loading, setLoading] = useState(isEdit)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const navigate = useNavigate()
  const { showToast } = useToast()

  useEffect(() => {
    if (!id) return
    let cancelled = false
    apiFetch<{ data: RekeningItem }>(`/admin-api/rekening/${id}`)
      .then((res) => {
        if (!cancelled) {
          setNamaBank(res.data.nama_bank)
          setNomorRekening(res.data.nomor_rekening)
          setNamaPemilik(res.data.nama_pemilik)
          setStatus(res.data.status)
        }
      })
      .catch((error) => {
        if (!cancelled) {
          showToast(error instanceof ApiError ? error.message : 'Rekening tidak ditemukan.', 'error')
          navigate('/rekening', { replace: true })
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id, navigate, showToast])

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    const next: Record<string, string> = {}
    if (!namaBank.trim()) next.nama_bank = 'Nama bank wajib diisi'
    if (!nomorRekening.trim()) next.nomor_rekening = 'Nomor rekening wajib diisi'
    if (!namaPemilik.trim()) next.nama_pemilik = 'Nama pemilik rekening wajib diisi'
    setErrors(next)
    if (Object.keys(next).length) return

    setSubmitting(true)
    const payload = {
      nama_bank: namaBank,
      nomor_rekening: nomorRekening,
      nama_pemilik: namaPemilik,
      status_ketersediaan: status,
    }

    try {
      const res = isEdit
        ? await apiFetch<{ pesan: string }>(`/admin-api/rekening/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
        : await apiFetch<{ pesan: string }>('/admin-api/rekening', { method: 'POST', body: JSON.stringify(payload) })
      showToast(res.pesan)
      navigate('/rekening')
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) {
        setErrors((error.data.errors as Record<string, string> | undefined) || {})
      } else {
        showToast(
          error instanceof ApiError ? error.message : 'Gagal menyimpan data. Data sebelumnya dipertahankan. Silakan coba lagi.',
          'error',
        )
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <p className="text-sm text-neutral-500">Memuat data rekening...</p>
  }

  return (
    <div>
      <PageTitle
        title={isEdit ? 'Ubah Rekening' : 'Tambah Rekening'}
        subtitle="Lengkapi informasi rekening tujuan transfer."
      />
      <form onSubmit={save}>
        <Card>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Nama bank" value={namaBank} onChange={(e) => setNamaBank(e.currentTarget.value)} error={errors.nama_bank} placeholder="Contoh: Bank BRI" />
            <Field label="Nomor rekening" value={nomorRekening} onChange={(e) => setNomorRekening(e.currentTarget.value)} error={errors.nomor_rekening} placeholder="Contoh: 1234-5678-9012" />
            <Field label="Nama pemilik" value={namaPemilik} onChange={(e) => setNamaPemilik(e.currentTarget.value)} error={errors.nama_pemilik} placeholder="Contoh: Rias Pesta" />
            <Field
              label="Status ketersediaan"
              value={status}
              onChange={(e) => setStatus(e.currentTarget.value as 'Aktif' | 'Nonaktif')}
              options={[{ label: 'Aktif', value: 'Aktif' }, { label: 'Nonaktif', value: 'Nonaktif' }]}
            />
          </div>
        </Card>
        <div className="mt-5 flex justify-end gap-3">
          <Button type="button" variant="outlined" onClick={() => navigate('/rekening')}><ArrowLeft size={16} />Batal</Button>
          <Button type="submit" loading={submitting}><Save size={16} />Simpan</Button>
        </div>
      </form>
    </div>
  )
}
