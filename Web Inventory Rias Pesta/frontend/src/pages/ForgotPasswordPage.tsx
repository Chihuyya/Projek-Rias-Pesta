import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { Button, Field } from '../components/ui'
import { apiFetch, ApiError } from '../lib/api'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)
  const [fieldError, setFieldError] = useState<string | undefined>(undefined)
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!email.trim()) {
      setFieldError('Email wajib diisi')
      setMessage('')
      return
    }

    setFieldError(undefined)
    setSubmitting(true)
    try {
      const res = await apiFetch<{ ok: boolean; pesan: string }>('/admin-api/auth/lupa-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      })
      setSuccess(true)
      setMessage(res.pesan)
    } catch (error) {
      setSuccess(false)
      setMessage(
        error instanceof ApiError
          ? error.message
          : 'Permintaan reset password tidak dapat diproses. Silakan ulangi dari halaman Lupa Password.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell title="Lupa Password" subtitle="Masukkan email Administrator untuk menerima tautan reset.">
      <form onSubmit={submit}>
        <Field
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.currentTarget.value)}
          error={fieldError}
        />
        {message && (
          <div className={`mt-4 rounded-xl p-3 text-sm font-semibold ${success ? 'bg-success-50 text-success' : 'bg-error-50 text-error'}`}>
            {message}
          </div>
        )}
        <Button className="mt-5 w-full" disabled={submitting}>
          {submitting ? 'Mengirim...' : 'Kirim Tautan'}
        </Button>
        <Link className="mt-5 flex items-center justify-center gap-2 text-sm font-semibold text-primary" to="/login">
          <ArrowLeft size={15} />
          Kembali ke Login
        </Link>
      </form>
    </AuthShell>
  )
}

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary p-5">
      <div className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-8 shadow-[0_20px_60px_rgba(28,25,23,0.08)]">
        <p className="mb-6 font-display text-xl font-semibold text-primary">Rias Pesta</p>
        <h1 className="font-display text-3xl font-semibold">{title}</h1>
        <p className="mb-7 mt-2 text-sm leading-6 text-neutral-500">{subtitle}</p>
        {children}
      </div>
    </div>
  )
}
