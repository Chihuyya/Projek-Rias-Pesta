import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Pencil, Plus } from 'lucide-react'
import { Badge, Button, Chips, Empty, Field, Modal, PageTitle, Pagination, Table, formatRupiah } from '../components/ui'
import { useToast } from '../components/Toast'
import { apiFetch, ApiError } from '../lib/api'
import type { Paket } from '../types'

const categories = ['Semua', 'House Wedding', 'Wedding Gedung', 'Photo-Video']

export default function PackagesPage() {
  const [items, setItems] = useState<Paket[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Semua')
  const [selected, setSelected] = useState<Paket | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const { showToast } = useToast()

  useEffect(() => {
    let cancelled = false
    apiFetch<{ data: Paket[] }>('/admin-api/paket')
      .then((res) => {
        if (!cancelled) setItems(res.data)
      })
      .catch((error) => {
        if (!cancelled) showToast(error instanceof ApiError ? error.message : 'Gagal memuat daftar paket.', 'error')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [showToast])

  const filtered = useMemo(
    () =>
      items.filter(
        (item) =>
          item.nama.toLowerCase().includes(query.toLowerCase()) &&
          (category === 'Semua' || item.kategori === category),
      ),
    [items, query, category],
  )

  const confirm = async () => {
    if (!selected) return
    setSubmitting(true)
    const action = selected.status === 'Aktif' ? 'nonaktifkan' : 'aktifkan'
    try {
      const res = await apiFetch<{ data: Paket; pesan: string }>(`/admin-api/paket/${selected.id}/${action}`, {
        method: 'PATCH',
      })
      setItems((prev) => prev.map((item) => (item.id === selected.id ? res.data : item)))
      showToast(res.pesan)
      setSelected(null)
    } catch (error) {
      showToast(error instanceof ApiError ? error.message : 'Gagal mengubah status paket.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <PageTitle
        title="Paket"
        subtitle="Kelola paket pernikahan dan isi layanannya."
        action={
          <Link to="/paket/tambah">
            <Button><Plus size={17} />Tambah Paket</Button>
          </Link>
        }
      />
      <div className="mb-4 space-y-4">
        <div className="max-w-md">
          <Field label="Pencarian nama" value={query} onChange={(e) => setQuery(e.currentTarget.value)} placeholder="Cari paket..." />
        </div>
        <Chips items={categories} active={category} onChange={setCategory} />
      </div>
      {loading ? (
        <p className="text-sm text-neutral-500">Memuat data paket...</p>
      ) : filtered.length ? (
        <>
          <Table headers={['Nama', 'Kategori', 'Harga', 'Status', 'Aksi']}>
            {filtered.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-4 font-semibold">{item.nama}</td>
                <td className="px-4 py-4 text-neutral-500">{item.kategori}</td>
                <td className="px-4 py-4">{formatRupiah(item.harga)}</td>
                <td className="px-4 py-4"><Badge status={item.status} /></td>
                <td className="px-4 py-4">
                  <div className="flex gap-2">
                    <Link to={`/paket/${item.id}/ubah`}>
                      <Button variant="outlined"><Pencil size={14} />Ubah</Button>
                    </Link>
                    <Button variant={item.status === 'Aktif' ? 'danger' : 'secondary'} onClick={() => setSelected(item)}>
                      {item.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
          <Pagination />
        </>
      ) : (
        <Empty title="Paket tidak ditemukan" />
      )}
      <Modal
        open={!!selected}
        title={`${selected?.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'} paket?`}
        onClose={() => setSelected(null)}
        footer={
          <>
            <Button variant="outlined" onClick={() => setSelected(null)} disabled={submitting}>Batal</Button>
            <Button variant={selected?.status === 'Aktif' ? 'danger' : 'primary'} onClick={confirm} loading={submitting}>
              Ya, lanjutkan
            </Button>
          </>
        }
      >
        <p>Paket tetap tersimpan, tetapi tidak dapat dipesan customer.</p>
      </Modal>
    </div>
  )
}
