import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Pencil, Plus, Search } from 'lucide-react'
import { Badge, Button, Empty, Field, Modal, PageTitle, Pagination, Table, formatRupiah } from '../components/ui'
import { useToast } from '../components/Toast'
import { apiFetch, ApiError } from '../lib/api'
import type { Produk } from '../types'

export default function ProductsPage() {
  const [items, setItems] = useState<Produk[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Produk | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const { showToast } = useToast()

  const loadProduk = async () => {
    setLoading(true)
    try {
      const res = await apiFetch<{ data: Produk[] }>('/admin-api/produk')
      setItems(res.data)
    } catch (error) {
      showToast(error instanceof ApiError ? error.message : 'Gagal memuat daftar produk.', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadProduk()
  }, [])

  const filtered = useMemo(
    () => items.filter((item) => item.nama.toLowerCase().includes(query.toLowerCase())),
    [items, query],
  )

  const confirm = async () => {
    if (!selected) return
    setSubmitting(true)
    const action = selected.status === 'Aktif' ? 'nonaktifkan' : 'aktifkan'
    try {
      const res = await apiFetch<{ data: Produk; pesan: string }>(`/admin-api/produk/${selected.id}/${action}`, {
        method: 'PATCH',
      })
      setItems((prev) => prev.map((item) => (item.id === selected.id ? res.data : item)))
      showToast(res.pesan)
      setSelected(null)
    } catch (error) {
      showToast(error instanceof ApiError ? error.message : 'Gagal mengubah status produk.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <PageTitle
        title="Produk"
        subtitle="Kelola produk dan layanan satuan Rias Pesta."
        action={
          <Link to="/produk/tambah">
            <Button><Plus size={17} />Tambah Produk</Button>
          </Link>
        }
      />
      <div className="mb-4 max-w-md">
        <Field label="Pencarian nama" value={query} onChange={(e) => setQuery(e.currentTarget.value)} placeholder="Cari produk..." />
      </div>
      {loading ? (
        <p className="text-sm text-neutral-500">Memuat data produk...</p>
      ) : filtered.length ? (
        <>
          <Table headers={['Foto', 'Nama', 'Kategori', 'Harga', 'Status', 'Aksi']}>
            {filtered.map((item) => (
              <tr key={item.id} className="hover:bg-neutral-50">
                <td className="px-4 py-3">
                  {item.foto ? (
                    <img src={item.foto} alt={item.nama} className="size-11 rounded-xl object-cover" />
                  ) : (
                    <div className="flex size-11 items-center justify-center rounded-xl bg-primary-50 text-primary">
                      <Search size={18} />
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 font-semibold">{item.nama}</td>
                <td className="px-4 py-3 text-neutral-500">{item.kategori}</td>
                <td className="px-4 py-3">{formatRupiah(item.harga)}</td>
                <td className="px-4 py-3"><Badge status={item.status} /></td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Link to={`/produk/${item.id}/ubah`}>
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
        <Empty title="Produk tidak ditemukan" description="Coba gunakan kata pencarian lain." />
      )}
      <Modal
        open={!!selected}
        title={`${selected?.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'} produk?`}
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
        <p>Produk tetap tersimpan, tetapi tidak dapat dipesan customer.</p>
      </Modal>
    </div>
  )
}
