import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Landmark, Pencil, Plus } from 'lucide-react'
import { Badge, Button, Empty, Field, Modal, PageTitle, Table } from '../components/ui'
import { useToast } from '../components/Toast'
import { apiFetch, ApiError } from '../lib/api'

export type RekeningItem = {
  id: string
  id_rekening: number
  nama_bank: string
  nomor_rekening: string
  nama_pemilik: string
  status: 'Aktif' | 'Nonaktif'
}

export default function AccountsPage() {
  const [items, setItems] = useState<RekeningItem[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<RekeningItem | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const { showToast } = useToast()

  useEffect(() => {
    let cancelled = false
    apiFetch<{ data: RekeningItem[] }>('/admin-api/rekening')
      .then((res) => {
        if (!cancelled) setItems(res.data)
      })
      .catch((error) => {
        if (!cancelled) showToast(error instanceof ApiError ? error.message : 'Gagal memuat daftar rekening.', 'error')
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
      items.filter((item) =>
        `${item.nama_bank} ${item.nomor_rekening} ${item.nama_pemilik}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [items, query],
  )

  const confirm = async () => {
    if (!selected) return
    setSubmitting(true)
    const action = selected.status === 'Aktif' ? 'nonaktifkan' : 'aktifkan'
    try {
      const res = await apiFetch<{ data: RekeningItem; pesan: string }>(
        `/admin-api/rekening/${selected.id}/${action}`,
        { method: 'PATCH' },
      )
      setItems((prev) => prev.map((item) => (item.id === selected.id ? res.data : item)))
      showToast(res.pesan)
      setSelected(null)
    } catch (error) {
      showToast(error instanceof ApiError ? error.message : 'Gagal mengubah status rekening.', 'error')
      setSelected(null)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <PageTitle
        title="Rekening Tujuan"
        subtitle="Kelola rekening tujuan pembayaran DP dan pelunasan."
        action={
          <Link to="/rekening/tambah">
            <Button><Plus size={17} />Tambah Rekening</Button>
          </Link>
        }
      />
      <div className="mb-4 max-w-md">
        <Field label="Pencarian rekening" value={query} onChange={(e) => setQuery(e.currentTarget.value)} placeholder="Cari bank, nomor, atau pemilik..." />
      </div>
      {loading ? (
        <p className="text-sm text-neutral-500">Memuat data rekening...</p>
      ) : filtered.length ? (
        <Table headers={['Bank', 'Nomor Rekening', 'Nama Pemilik', 'Status', 'Aksi']}>
          {filtered.map((item) => (
            <tr key={item.id} className="hover:bg-neutral-50">
              <td className="px-4 py-4 font-semibold">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-primary-50 text-primary">
                    <Landmark size={15} />
                  </span>
                  {item.nama_bank}
                </div>
              </td>
              <td className="px-4 py-4 font-mono text-neutral-700">{item.nomor_rekening}</td>
              <td className="px-4 py-4">{item.nama_pemilik}</td>
              <td className="px-4 py-4"><Badge status={item.status} /></td>
              <td className="px-4 py-4">
                <div className="flex gap-2">
                  <Link to={`/rekening/${item.id}/ubah`}>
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
      ) : (
        <Empty title="Rekening tidak ditemukan" description="Coba gunakan kata pencarian lain." />
      )}
      <Modal
        open={!!selected}
        title={`${selected?.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'} rekening?`}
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
        <p>
          {selected?.status === 'Aktif'
            ? 'Rekening nonaktif tidak ditampilkan kepada customer. Minimal satu rekening harus tetap aktif.'
            : 'Rekening aktif akan ditampilkan kepada customer sebagai tujuan transfer.'}
        </p>
      </Modal>
    </div>
  )
}
