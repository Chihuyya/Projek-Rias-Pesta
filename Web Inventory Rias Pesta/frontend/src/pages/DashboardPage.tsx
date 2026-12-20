import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, Boxes, ClipboardList, CreditCard, FileText, Landmark, PackageOpen } from 'lucide-react'
import { useAuth } from '../app/AuthContext'
import { Button, Card, PageTitle } from '../components/ui'
import { apiFetch } from '../lib/api'

export default function DashboardPage() {
  const { admin } = useAuth()
  const [counts, setCounts] = useState({ menunggu_validasi: 0, menunggu_verifikasi: 0 })

  useEffect(() => {
    let cancelled = false
    const fetchDashboard = () => {
      if (document.visibilityState === 'hidden') return
      apiFetch<{ menunggu_validasi: number; menunggu_verifikasi: number }>('/admin-api/dashboard')
        .then((data) => {
          if (!cancelled) {
            setCounts({
              menunggu_validasi: data.menunggu_validasi,
              menunggu_verifikasi: data.menunggu_verifikasi,
            })
          }
        })
        .catch(() => undefined)
    }

    fetchDashboard()
    const timer = window.setInterval(fetchDashboard, 5000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') fetchDashboard()
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      cancelled = true
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  const shortcuts = [
    ['/produk', 'Produk', 'Kelola layanan satuan', Boxes],
    ['/paket', 'Paket', 'Atur paket pernikahan', PackageOpen],
    ['/rekening', 'Rekening', 'Kelola rekening tujuan', Landmark],
    ['/pesanan', 'Pesanan', 'Periksa pesanan customer', ClipboardList],
    ['/pembayaran', 'Pembayaran', 'Verifikasi bukti transfer', CreditCard],
    ['/laporan', 'Laporan', 'Lihat transaksi', FileText],
  ] as const

  return (
    <div>
      <PageTitle
        title="Halaman Administrasi"
        subtitle={`Selamat datang, ${admin?.nama || 'Administrator'}. Berikut pekerjaan yang perlu ditinjau.`}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="relative overflow-hidden">
          <div className="absolute right-0 top-0 size-24 rounded-bl-full bg-primary-50" />
          <p className="relative text-sm font-semibold text-neutral-500">Pesanan menunggu validasi</p>
          <p className="relative mt-3 font-display text-4xl font-semibold">{counts.menunggu_validasi}</p>
          <Link to="/pesanan" className="relative mt-5 inline-block">
            <Button variant="secondary">Lihat <ArrowRight size={16} /></Button>
          </Link>
        </Card>
        <Card className="relative overflow-hidden">
          <div className="absolute right-0 top-0 size-24 rounded-bl-full bg-success-50" />
          <p className="relative text-sm font-semibold text-neutral-500">Pembayaran menunggu verifikasi</p>
          <p className="relative mt-3 font-display text-4xl font-semibold">{counts.menunggu_verifikasi}</p>
          <Link to="/pembayaran" className="relative mt-5 inline-block">
            <Button variant="outlined">Lihat <ArrowRight size={16} /></Button>
          </Link>
        </Card>
      </div>
      <h2 className="mb-4 mt-8 font-display text-xl font-semibold">Pintasan</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {shortcuts.map(([to, label, description, Icon]) => (
          <Link
            to={to}
            key={to}
            className="group rounded-2xl border border-neutral-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-primary-100 hover:shadow-lg"
          >
            <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-primary-50 text-primary">
              <Icon size={19} />
            </div>
            <div className="font-semibold">{label}</div>
            <div className="mt-1 text-xs leading-5 text-neutral-500">{description}</div>
          </Link>
        ))}
      </div>
    </div>
  )
}
