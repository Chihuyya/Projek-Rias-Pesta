import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react'
import { Button, Card, Field, PageTitle } from '../components/ui'
import { useToast } from '../components/Toast'
import { apiFetch, ApiError } from '../lib/api'
import type { IsiPaket, Kategori, Kelompok, Paket } from '../types'

const row: IsiPaket = { kelompok: 'Dekorasi', komponen: '', jumlah: 1, keterangan: '' }
const blank: Paket = {
  id: '',
  nama: '',
  deskripsi: '',
  harga: 0,
  kategori: 'House Wedding',
  fasilitas: '',
  layanan: '',
  status: 'Aktif',
  isi: [{ ...row }],
}

type KomponenRef = { id_komponen: number; nama: string; kelompok: string }

export default function PackageFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const [form, setForm] = useState<Paket>({ ...blank, isi: [{ ...row }] })
  const [harga, setHarga] = useState('')
  const [foto, setFoto] = useState<File | null>(null)
  const [komponenList, setKomponenList] = useState<KomponenRef[]>([])
  const [loading, setLoading] = useState(isEdit)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const navigate = useNavigate()
  const { showToast } = useToast()

  useEffect(() => {
    let cancelled = false
    apiFetch<{ komponen: KomponenRef[] }>('/admin-api/paket/referensi')
      .then((res) => {
        if (!cancelled && Array.isArray(res.komponen)) {
          setKomponenList(res.komponen)
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!id) return
    let cancelled = false
    apiFetch<{ data: Paket }>(`/admin-api/paket/${id}`)
      .then((res) => {
        if (!cancelled) {
          setForm({
            ...res.data,
            isi: res.data.isi.length > 0 ? res.data.isi : [{ ...row }],
          })
          setHarga(String(res.data.harga))
        }
      })
      .catch((error) => {
        if (!cancelled) {
          showToast(error instanceof ApiError ? error.message : 'Paket tidak ditemukan.', 'error')
          navigate('/paket', { replace: true })
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id, navigate, showToast])

  const set = (key: keyof Paket, value: unknown) => setForm((prev) => ({ ...prev, [key]: value }))
  const updateRow = (index: number, key: keyof IsiPaket, value: unknown) =>
    setForm((prev) => ({
      ...prev,
      isi: prev.isi.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    }))

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    const next: Record<string, string> = {}
    if (!form.nama.trim()) next.nama = 'Nama wajib diisi'
    if (!form.deskripsi.trim()) next.deskripsi = 'Deskripsi wajib diisi'
    if (harga.trim() === '' || Number.isNaN(Number(harga)) || Number(harga) < 0) next.harga = 'Harga harus berupa angka'
    if (!form.fasilitas.trim()) next.fasilitas = 'Fasilitas wajib diisi'
    if (!form.layanan.trim()) next.layanan = 'Layanan wajib diisi'

    const isiTerisi = form.isi.filter(
      (item) => item.komponen.trim() !== '' || (item.keterangan ?? '').trim() !== '',
    )
    if (isiTerisi.some((item) => !item.komponen.trim())) {
      next.isi = 'Komponen isi paket wajib diisi'
    }

    setErrors(next)
    if (Object.keys(next).length) return

    setSubmitting(true)
    const body = new FormData()
    body.append('nama', form.nama)
    body.append('kategori', form.kategori)
    body.append('deskripsi', form.deskripsi)
    body.append('harga', harga)
    body.append('fasilitas', form.fasilitas)
    body.append('layanan', form.layanan)
    body.append('status_ketersediaan', form.status)
    body.append(
      'isi',
      JSON.stringify(
        isiTerisi.map((item) => ({
          kelompok: item.kelompok,
          komponen: item.komponen,
          jumlah: item.jumlah || null,
          keterangan: item.keterangan || null,
        })),
      ),
    )
    if (foto) body.append('foto', foto)

    try {
      const url = isEdit ? `/admin-api/paket/${id}` : '/admin-api/paket'
      const res = await apiFetch<{ pesan: string }>(url, { method: 'POST', body })
      showToast(res.pesan)
      navigate('/paket')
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
    return <p className="text-sm text-neutral-500">Memuat data paket...</p>
  }

  return (
    <div>
      <PageTitle title={isEdit ? 'Ubah Paket' : 'Tambah Paket'} subtitle="Atur informasi dan komponen isi paket." />
      <form onSubmit={save}>
        <Card>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Nama" value={form.nama} onChange={(e) => set('nama', e.currentTarget.value)} error={errors.nama} />
            <Field label="Harga" value={harga} inputMode="numeric" onChange={(e) => setHarga(e.currentTarget.value)} error={errors.harga} />
            <Field
              label="Kategori"
              value={form.kategori}
              onChange={(e) => set('kategori', e.currentTarget.value as Kategori)}
              options={['House Wedding', 'Wedding Gedung', 'Photo-Video', 'Sewa Baju'].map((x) => ({ label: x, value: x }))}
            />
            <Field
              label="Status ketersediaan"
              value={form.status}
              onChange={(e) => set('status', e.currentTarget.value)}
              options={['Aktif', 'Nonaktif'].map((x) => ({ label: x, value: x }))}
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
        <Card className="mt-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-semibold">Isi Paket</h2>
              <p className="text-sm text-neutral-500">Kelompokkan setiap komponen paket.</p>
            </div>
            <Button type="button" variant="secondary" onClick={() => setForm((prev) => ({ ...prev, isi: [...prev.isi, { ...row }] }))}>
              <Plus size={16} />Tambah Baris
            </Button>
          </div>
          <div className="space-y-3">
            {form.isi.map((item, index) => {
              const filteredKomponen = komponenList.filter((k) => k.kelompok === item.kelompok)
              const listId = `komponen-options-${index}`
              return (
              <div key={index} className="grid gap-3 rounded-xl bg-neutral-50 p-3 md:grid-cols-[1.2fr_1.5fr_0.6fr_1.4fr_auto]">
                <Field
                  label="Kelompok"
                  value={item.kelompok}
                  onChange={(e) => updateRow(index, 'kelompok', e.currentTarget.value as Kelompok)}
                  options={['Dekorasi', 'Tenda', 'Attire & Makeup', 'Include'].map((x) => ({ label: x, value: x }))}
                />
                <div>
                  <Field
                    label="Komponen"
                    list={listId}
                    placeholder="Pilih atau ketik komponen..."
                    value={item.komponen}
                    onChange={(e) => updateRow(index, 'komponen', e.currentTarget.value)}
                  />
                  <datalist id={listId}>
                    {filteredKomponen.map((k) => (
                      <option key={k.id_komponen} value={k.nama} />
                    ))}
                  </datalist>
                </div>
                <Field
                  label="Jumlah"
                  type="number"
                  min="1"
                  value={item.jumlah ?? ''}
                  onChange={(e) => updateRow(index, 'jumlah', e.currentTarget.value ? Number(e.currentTarget.value) : null)}
                />
                <Field label="Keterangan" value={item.keterangan || ''} onChange={(e) => updateRow(index, 'keterangan', e.currentTarget.value)} />
                <Button
                  type="button"
                  variant="danger"
                  className="self-end"
                  onClick={() => setForm((prev) => ({ ...prev, isi: prev.isi.filter((_, i) => i !== index) }))}
                  disabled={form.isi.length === 1}
                >
                  <Trash2 size={16} />
                </Button>
              </div>
              )
            })}
            {errors.isi && <p className="text-sm font-semibold text-error">{errors.isi}</p>}
          </div>
        </Card>
        <div className="mt-5 flex justify-end gap-3">
          <Button type="button" variant="outlined" onClick={() => navigate('/paket')}><ArrowLeft size={16} />Batal</Button>
          <Button type="submit" loading={submitting}><Save size={16} />Simpan</Button>
        </div>
      </form>
    </div>
  )
}
