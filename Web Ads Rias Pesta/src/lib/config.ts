// Konfigurasi Web 1 (WebAds) — Rias Pesta Wedding Organizer
// Jangan pernah menaruh API key atau kredensial rahasia di kode frontend.
//
// Panduan Alamat Dasar (API_BASE):
// - Uji bareng di 1 WiFi (laptop berbeda):
//   VITE_API_BASE=http://192.168.1.43:8000/api
//   Link Inventory Website: http://192.168.1.43:8000/admin/login
// - Uji di 1 laptop yang sama:
//   VITE_API_BASE=http://localhost:8000/api
// - Produksi (hosting):
//   VITE_API_BASE=https://domain-web2-anda.com/api

const envApiBase = import.meta.env.VITE_API_BASE?.trim()
const envAdminLoginUrl = import.meta.env.VITE_ADMIN_LOGIN_URL?.trim()
const envUseMock = import.meta.env.VITE_USE_MOCK?.trim()

const API_BASE = envApiBase || 'http://localhost:8000/api'
const ADMIN_LOGIN_URL =
  envAdminLoginUrl || `${API_BASE.replace(/\/api\/?$/, '')}/admin/login`

export const CONFIG = {
  API_BASE,
  ADMIN_LOGIN_URL,
  // P10: Mock hanya boleh aktif saat pengembangan (development), wajib mati di build produksi.
  USE_MOCK: import.meta.env.PROD
    ? false
    : envUseMock !== undefined
      ? envUseMock === 'true'
      : !envApiBase,
}
