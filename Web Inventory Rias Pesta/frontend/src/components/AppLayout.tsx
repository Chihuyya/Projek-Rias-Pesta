import { useState } from 'react'
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { Boxes, ClipboardList, CreditCard, FileText, Landmark, LayoutDashboard, LogOut, Menu, PackageOpen, X } from 'lucide-react'
import { useAuth } from '../app/AuthContext'

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/produk', label: 'Produk', icon: Boxes },
  { to: '/paket', label: 'Paket', icon: PackageOpen },
  { to: '/rekening', label: 'Rekening', icon: Landmark },
  { to: '/pesanan', label: 'Pesanan', icon: ClipboardList },
  { to: '/pembayaran', label: 'Pembayaran', icon: CreditCard },
  { to: '/laporan', label: 'Laporan', icon: FileText },
]

export function ProtectedLayout() {
  const { loading, loggedIn, admin, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-secondary text-sm text-neutral-500">Memuat panel administrasi...</div>
  }

  if (!loggedIn || !admin) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  const today = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date())

  const initials = admin.nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'AD'

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const sidebar = (
    <aside className="flex h-full w-65 flex-col bg-sidebar px-4 py-5 text-white">
      <div className="mb-8 flex items-center justify-between px-2">
        <div>
          <div className="font-display text-xl font-semibold">Rias Pesta</div>
          <div className="mt-0.5 text-xs text-white/50">Panel Administrator</div>
        </div>
        <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Tutup menu"><X /></button>
      </div>
      <nav className="space-y-1">
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                isActive ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-white/65 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
      <button onClick={handleLogout} className="mt-auto flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/65 hover:bg-white/5 hover:text-white">
        <LogOut size={18} />
        Keluar
      </button>
    </aside>
  )

  return (
    <div className="min-h-screen bg-secondary">
      <div className="fixed inset-y-0 left-0 hidden lg:block">{sidebar}</div>
      {open && (
        <div className="fixed inset-0 z-40 bg-neutral-950/40 lg:hidden">
          <div className="h-full">{sidebar}</div>
        </div>
      )}
      <div className="lg:pl-65">
        <header className="sticky top-0 z-30 flex h-18 items-center justify-between border-b border-neutral-200 bg-secondary/90 px-4 backdrop-blur-md sm:px-7">
          <button className="rounded-lg border border-neutral-200 bg-white p-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Buka menu">
            <Menu size={20} />
          </button>
          <div className="hidden text-sm text-neutral-500 sm:block">{today}</div>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <div className="text-sm font-semibold text-neutral-900">{admin.nama}</div>
              <div className="text-xs text-neutral-500">{admin.email}</div>
            </div>
            <div className="flex size-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">{initials}</div>
          </div>
        </header>
        <main className="mx-auto max-w-350 p-4 sm:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
