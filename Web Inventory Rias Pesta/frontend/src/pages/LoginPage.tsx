import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { LockKeyhole } from 'lucide-react'
import { useAuth } from '../app/AuthContext'
import { Button, Field } from '../components/ui'

export default function LoginPage() {
  const { loading, loggedIn, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [limited, setLimited] = useState(false)

  if (!loading && loggedIn) return <Navigate to="/" replace />

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const next: Record<string, string> = {}
    if (!email.trim()) next.email = 'Email wajib diisi'
    if (!password) next.password = 'Kata sandi wajib diisi'
    if (Object.keys(next).length) return setErrors(next)

    setSubmitting(true)
    setErrors({})
    const result = await login(email, password)
    setSubmitting(false)

    if (result.ok) {
      setLimited(false)
      navigate((location.state as { from?: string })?.from || '/', { replace: true })
    } else {
      setLimited(Boolean(result.limited))
      setErrors({
        ...(result.errors || {}),
        general: result.pesan || 'Email atau kata sandi salah',
      })
    }
  }

  return (
    <div className="grid min-h-screen bg-secondary lg:grid-cols-[1fr_1.05fr]">
      <div className="hidden bg-sidebar p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="font-display text-2xl font-semibold">Rias Pesta</div>
        <div className="max-w-xl">
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.25em] text-primary-100">Atelier Nuance</p>
          <h1 className="font-display text-5xl font-semibold leading-tight">Kelola setiap detail pesta dengan tenang.</h1>
          <p className="mt-5 max-w-md text-base leading-7 text-white/60">Panel administrasi terpusat untuk produk, paket, pesanan, dan pembayaran Rias Pesta.</p>
        </div>
        <p className="text-xs text-white/35">Sistem Manajemen Rias Pesta Wedding Organizer</p>
      </div>
      <div className="flex items-center justify-center p-5">
        <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-7 shadow-[0_20px_60px_rgba(28,25,23,0.08)] sm:p-9">
          <div className="mb-7 flex size-12 items-center justify-center rounded-2xl bg-primary-50 text-primary"><LockKeyhole /></div>
          <h2 className="font-display text-3xl font-semibold text-neutral-900">Selamat datang</h2>
          <p className="mt-2 text-sm text-neutral-500">Masuk menggunakan akun Administrator.</p>
          {errors.general && <div className="mt-5 rounded-xl bg-error-50 p-3 text-sm font-semibold text-error">{errors.general}</div>}
          <div className="mt-6 space-y-4">
            <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.currentTarget.value)} error={errors.email} placeholder="admin@riaspesta.test" />
            <Field label="Kata sandi" type="password" value={password} onChange={(e) => setPassword(e.currentTarget.value)} error={errors.password} placeholder="Masukkan kata sandi" />
          </div>
          <div className="mt-3 text-right">
            <Link to="/lupa-password" className="text-sm font-semibold text-primary hover:underline">Lupa Password</Link>
          </div>
          <Button type="submit" className="mt-6 w-full" disabled={submitting || limited}>
            {submitting ? 'Memproses...' : 'Login'}
          </Button>
        </form>
      </div>
    </div>
  )
}
