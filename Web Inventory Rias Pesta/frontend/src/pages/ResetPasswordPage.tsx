import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { Button, Field } from '../components/ui'
import { apiFetch, ApiError } from '../lib/api'
import { AuthShell } from './ForgotPasswordPage'

export default function ResetPasswordPage() {
  const { token: paramToken } = useParams<{ token: string }>()
  const [searchParams] = useSearchParams()
  const token = paramToken || searchParams.get('token') || ''

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [tokenError, setTokenError] = useState('')
  const [checking, setChecking] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!token) {
      setTokenError('Permintaan reset password tidak dapat diproses. Silakan ulangi dari halaman Lupa Password.')
      setChecking(false)
      return
    }

    let cancelled = false
    apiFetch<{ valid: boolean }>(`/admin-api/auth/reset-password/${encodeURIComponent(token)}`)
      .then(() => {
        if (!cancelled) setTokenError('')
      })
      .catch((error) => {
        if (!cancelled) {
          setTokenError(
            error instanceof ApiError
              ? error.message
              : 'Permintaan reset password tidak dapat diproses. Silakan ulangi dari halaman Lupa Password.',
          )
        }
      })
      .finally(() => {
        if (!cancelled) setChecking(false)
      })

    return () => {
      cancelled = true
    }
  }, [token])

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const next: Record<string, string> = {}
    if (!password) next.kata_sandi_baru = 'Kata sandi baru wajib diisi'
    if (password !== confirm) next.konfirmasi_kata_sandi = 'Konfirmasi kata sandi harus sama'
    if (Object.keys(next).length) return setErrors(next)

    setSubmitting(true)
    setErrors({})
    try {
      await apiFetch<{ ok: boolean; pesan: string }>('/admin-api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          token,
          kata_sandi_baru: password,
          konfirmasi_kata_sandi: confirm,
        }),
      })
      setDone(true)
    } catch (error) {
      if (error instanceof ApiError) {
        const apiErrors = (error.data.errors as Record<string, string> | undefined) || {}
        if (Object.keys(apiErrors).length > 0) {
          setErrors(apiErrors)
        } else {
          setTokenError(error.message)
        }
      } else {
        setTokenError('Gagal memproses permintaan reset password.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell title="Kata sandi baru" subtitle="Buat kata sandi baru untuk akun Administrator.">
      {checking ? (
        <p className="text-sm text-neutral-500">Memeriksa tautan reset...</p>
      ) : done ? (
        <div>
          <div className="rounded-xl bg-success-50 p-4 text-sm font-semibold text-success">Password berhasil diubah</div>
          <Link to="/login">
            <Button className="mt-5 w-full">Ke halaman Login</Button>
          </Link>
        </div>
      ) : tokenError ? (
        <div>
          <div className="rounded-xl bg-error-50 p-4 text-sm font-semibold text-error">{tokenError}</div>
          <Link to="/lupa-password">
            <Button className="mt-5 w-full">Kembali ke Lupa Password</Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={submit}>
          <div className="space-y-4">
            <Field
              label="Kata sandi baru"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.currentTarget.value)}
              error={errors.kata_sandi_baru}
            />
            <Field
              label="Konfirmasi kata sandi"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.currentTarget.value)}
              error={errors.konfirmasi_kata_sandi}
            />
          </div>
          <Button className="mt-5 w-full" disabled={submitting}>
            {submitting ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </form>
      )}
    </AuthShell>
  )
}
