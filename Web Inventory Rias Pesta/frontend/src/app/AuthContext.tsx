import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { apiFetch, ApiError } from '../lib/api'

export type AdminUser = {
  id_akun: number
  nama: string
  email: string
}

type LoginResult = {
  ok: boolean
  pesan?: string
  errors?: Record<string, string>
  limited?: boolean
}

type AuthContextValue = {
  loading: boolean
  loggedIn: boolean
  admin: AdminUser | null
  login: (email: string, kataSandi: string) => Promise<LoginResult>
  logout: () => Promise<void>
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue>({
  loading: true,
  loggedIn: false,
  admin: null,
  login: async () => ({ ok: false }),
  logout: async () => undefined,
  refresh: async () => undefined,
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true)
  const [admin, setAdmin] = useState<AdminUser | null>(null)

  const refresh = useCallback(async () => {
    try {
      const data = await apiFetch<{ authenticated: boolean; admin: AdminUser | null }>('/admin-api/auth/me')
      setAdmin(data.authenticated ? data.admin : null)
    } catch {
      setAdmin(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const login = async (email: string, kataSandi: string): Promise<LoginResult> => {
    try {
      const data = await apiFetch<{ ok: boolean; admin: AdminUser }>('/admin-api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, kata_sandi: kataSandi }),
      })
      setAdmin(data.admin)
      return { ok: true }
    } catch (error) {
      if (error instanceof ApiError) {
        return {
          ok: false,
          pesan: error.message,
          errors: (error.data.errors as Record<string, string> | undefined) || undefined,
          limited: error.status === 429,
        }
      }
      return { ok: false, pesan: 'Gagal terhubung ke server.' }
    }
  }

  const logout = async () => {
    try {
      await apiFetch('/admin-api/auth/logout', { method: 'POST' })
    } finally {
      setAdmin(null)
    }
  }

  return (
    <AuthContext.Provider value={{ loading, loggedIn: admin !== null, admin, login, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
