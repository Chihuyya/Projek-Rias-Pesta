import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ArrowLeft, Save } from 'lucide-react'
import { Button, Card, Field, PageTitle } from '../components/ui'
import { useToast } from '../components/Toast'
import { apiFetch, ApiError } from '../lib/api'
import type { Kategori, Produk } from '../types'

const kategoriOptions: Kategori[] = ['House Wedding', 'Wedding Gedung', 'Photo-Video', 'Sewa Baju']

const blank: Produk = {
  id: '',
  nama: '',
  deskripsi: '',
  kategori: 'Sewa Baju',
  harga: 0,
  fasilitas: '',
  layanan: '',
  status: 'Aktif',
}

export default function ProductFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const [form, setForm] = useState<Produk>({ ...blank })
  const [harga, setHarga] = useState('')
  const [foto, setFoto] = useState<File | null>(null)
  const [loading, setLoading] = useState(isEdit)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const navigate = useNavigate()
  const { showToast } = useToast()

  useEffect(() => {
    if (!id) return
    let cancelled = false
    apiFetch<{ data: Produk }>(`/admin-api/produk/${id}`)
      .then((res) => {
        if (!cancelled) {
          setForm(res.data)
          setHarga(String(res.data.harga))
        }
      })
      .catch((error) => {
        if (!cancelled) {
          showToast(error instanceof ApiError ? error.message : 'Produk tidak ditemukan.', 'error')
          navigate('/produk', { replace: true })
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id, navigate, showToast])

  const set = (key: keyof Produk, value: unknown) => setForm((prev) => ({ ...prev, [key]: value }))

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    const next: Record<string, string> = {}
    if (!form.nama.trim()) next.nama = 'Nama wajib diisi'
    if (!form.deskripsi.trim()) next.deskripsi = 'Deskripsi wajib diisi'
    if (harga.trim() === '' || Number.isNaN(Number(harga)) || Number(harga) < 0) next.harga = 'Harga harus berupa angka'
    if (!form.fasilitas.trim()) next.fasilitas = 'Fasilitas wajib diisi'
    if (!form.layanan.trim()) next.layanan = 'Layanan wajib diisi'
    setErrors(next)
    if (Object.keys(next).length) return

    setSubmitting(true)
    const body = new FormData()
    body.append('nama', form.nama)
    body.append('deskripsi', form.deskripsi)
    body.append('kategori', form.kategori)
    body.append('harga', harga)
    body.append('fasilitas', form.fasilitas)
    body.append('layanan', form.layanan)
    body.append('status_ketersediaan', form.status)
    if (foto) body.append('foto', foto)

    try {
      const url = isEdit ? `/admin-api/produk/${id}` : '/admin-api/produk'
      const res = await apiFetch<{ pesan: string }>(url, { method: 'POST', body })
      showToast(res.pesan)
      navigate('/produk')
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) {
        setErrors((error.data.errors as Record<string, string> | undefined) || {})
      } else {
        showToast('Gagal menyimpan data. Data sebelumnya dipertahankan. Silakan coba lagi.', 'error')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <p className="text-sm text-neutral-500">Memuat data produk...</p>
  }

  return (
    <div>
      <PageTitle
        title={isEdit ? 'Ubah Produk' : 'Tambah Produk'}
        subtitle="Lengkapi informasi produk. Semua kolom wajib kecuali foto."
      />
      <form onSubmit={save}>
        <Card>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Nama" value={form.nama} onChange={(e) => set('nama', e.currentTarget.value)} error={errors.nama} />
            <Field label="Harga" inputMode="numeric" value={harga} onChange={(e) => setHarga(e.currentTarget.value)} error={errors.harga} />
            <Field
              label="Kategori"
              value={form.kategori}
              onChange={(e) => set('kategori', e.currentTarget.value as Kategori)}
              options={kategoriOptions.map((x) => ({ label: x, value: x }))}
              error={errors.kategori}
            />
            <Field
              label="Status ketersediaan"
              value={form.status}
              onChange={(e) => set('status', e.currentTarget.value)}
              options={[{ label: 'Aktif', value: 'Aktif' }, { label: 'Nonaktif', value: 'Nonaktif' }]}
            />
            <div className="md:col-span-2">
              <Field label="Deskripsi" multiline value={form.deskripsi} onChange={(e) => set('deskripsi', e.currentTarget.value)} error={errors.deskripsi} />
            </div>
            <Field label="Fasilitas" multiline value={form.fasilitas} onChange={(e) => set('fasilitas', e.currentTarget.value)} error={errors.fasilitas} />
            <Field label="Layanan" multiline value={form.layanan} onChange={(e) => set('layanan', e.currentTarget.value)} error={errors.layanan} />
            <div className="md:col-span-2">
              <Field
                label="Foto (opsional)"
                type="file"
                accept=".png,.jpg,.jpeg"
                hint="PNG/JPG, maksimal 5 MB"
                error={errors.foto}
                onChange={(e) => setFoto((e.currentTarget as HTMLInputElement).files?.[0] || null)}
              />
            </div>
          </div>
        </Card>
        <div className="mt-5 flex justify-end gap-3">
          <Button type="button" variant="outlined" onClick={() => navigate('/produk')}><ArrowLeft size={16} />Batal</Button>
          <Button type="submit" loading={submitting}><Save size={16} />Simpan</Button>
        </div>
      </form>
    </div>
  )
}
