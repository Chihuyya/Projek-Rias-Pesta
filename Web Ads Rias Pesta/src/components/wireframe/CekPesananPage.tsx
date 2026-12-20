import React from 'react'
import { apakahApiError, cekPesanan } from '../../lib/api'
import type { PesananAksesResponse } from '../../lib/types'
import { apakahWAValid, bersihWA } from '../../lib/utils'
import { WHATSAPP_ADMIN_URL } from '../../lib/wireframeData'

interface CekPesananPageProps {
  initialNomor: string
  initialWhatsapp: string
  autoLookup?: boolean
  onFound: (order: PesananAksesResponse, whatsapp: string) => void
}

export function CekPesananPage({
  initialNomor,
  initialWhatsapp,
  autoLookup = false,
  onFound,
}: CekPesananPageProps) {
  const [nomor, setNomor] = React.useState(initialNomor)
  const [whatsapp, setWhatsapp] = React.useState(initialWhatsapp)
  const [loading, setLoading] = React.useState(false)
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)

  const jalankanCari = React.useCallback(
    async (nomorInput: string, waInput: string) => {
      const cleanNomor = nomorInput.trim().toUpperCase()
      const cleanWa = bersihWA(waInput)

      if (!cleanNomor) {
        setErrorMsg('Nomor pesanan wajib diisi.')
        return
      }
      if (!apakahWAValid(cleanWa)) {
        setErrorMsg(
          'Nomor WhatsApp harus diawali 08 dan terdiri dari 10–13 digit angka.'
        )
        return
      }

      setLoading(true)
      setErrorMsg(null)
      try {
        const res = await cekPesanan({
          nomor_pesanan: cleanNomor,
          nomor_whatsapp: cleanWa,
        })
        onFound(res, cleanWa)
      } catch (err) {
        setErrorMsg(
          apakahApiError(err)
            ? err.pesan
            : 'Layanan sedang bermasalah, coba lagi nanti'
        )
      } finally {
        setLoading(false)
      }
    },
    [onFound]
  )

  React.useEffect(() => {
    setNomor(initialNomor)
    setWhatsapp(initialWhatsapp)
    if (autoLookup && initialNomor && initialWhatsapp) {
      jalankanCari(initialNomor, initialWhatsapp)
    }
  }, [initialNomor, initialWhatsapp, autoLookup, jalankanCari])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return
    jalankanCari(nomor, whatsapp)
  }

  return (
    <div
      className="flex flex-col gap-[24px] items-start min-h-[620px] px-6 py-[64px] max-w-[752px] mx-auto w-full"
      data-node-id="3:28"
      data-name="Main"
    >
      <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#800020] text-[11px] w-full">
        CEK PESANAN
      </p>

      <h1 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal text-[#1c1917] text-[36px] lg:text-[44px] leading-[1.25] w-full">
        <span className="block">Cerita Anda,</span>
        <span className="block">sudah sampai mana?</span>
      </h1>

      <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[14px] w-full">
        Lihat status, rincian pembayaran, bukti transfer, dan invoice tanpa
        perlu membuat akun.
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white flex flex-col gap-[24px] items-start p-[24px] lg:p-[32px] w-full"
        data-name="Form pencarian pesanan"
      >
        {errorMsg && (
          <div
            className="[word-break:break-word] bg-[#fceaea] flex flex-col gap-[8px] items-start leading-[1.5] p-[18px] text-[#c62828] w-full"
            role="alert"
          >
            <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[14px] w-full">
              Tidak dapat mengakses pesanan
            </p>
            <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[12px] w-full">
              {errorMsg}
            </p>
          </div>
        )}

        <div className="flex flex-col gap-[8px] items-start w-full">
          <label
            htmlFor="cek-nomor-pesanan"
            className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[12px] w-full"
          >
            Nomor pesanan
          </label>
          <input
            id="cek-nomor-pesanan"
            type="text"
            value={nomor}
            onChange={(e) => {
              setNomor(e.target.value)
              if (errorMsg) setErrorMsg(null)
            }}
            placeholder="RP-2026-001"
            className={`bg-[#faf7f2] border border-solid font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] p-[14px] rounded-[4px] text-[#1c1917] text-[13px] w-full outline-none focus:border-[#800020] uppercase placeholder:normal-case ${
              errorMsg ? 'border-[#c62828]' : 'border-[#ded6cb]'
            }`}
          />
        </div>

        <div className="flex flex-col gap-[8px] items-start w-full">
          <label
            htmlFor="cek-nomor-wa"
            className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[12px] w-full"
          >
            Nomor WhatsApp
          </label>
          <input
            id="cek-nomor-wa"
            type="tel"
            value={whatsapp}
            onBlur={() => {
              if (whatsapp.trim()) setWhatsapp(bersihWA(whatsapp))
            }}
            onChange={(e) => {
              setWhatsapp(e.target.value)
              if (errorMsg) setErrorMsg(null)
            }}
            placeholder="081200000001"
            className={`bg-[#faf7f2] border border-solid font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] p-[14px] rounded-[4px] text-[#1c1917] text-[13px] w-full outline-none focus:border-[#800020] ${
              errorMsg ? 'border-[#c62828]' : 'border-[#ded6cb]'
            }`}
          />
        </div>

        <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[12px] w-full">
          Gunakan nomor WhatsApp yang sama saat membuat pesanan.
        </p>

        <button
          type="submit"
          disabled={loading}
          className={`flex items-center justify-center px-[22px] py-[14px] rounded-[4px] w-full transition-colors ${
            loading
              ? 'bg-[#e4ded6] cursor-not-allowed'
              : 'bg-[#800020] hover:bg-[#660019] cursor-pointer'
          }`}
          data-node-id="3:851"
        >
          <span
            className={`font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[13px] whitespace-nowrap ${
              loading ? 'text-[#6d655f]' : 'text-white'
            }`}
          >
            {loading ? 'Mencari pesanan…' : 'Cari pesanan →'}
          </span>
        </button>
      </form>

      <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[12px] w-full">
        Nomor pesanan ada di halaman konfirmasi setelah Anda mengirim pesanan.
        Butuh bantuan?{' '}
        <a
          href={WHATSAPP_ADMIN_URL}
          target="_blank"
          rel="noreferrer"
          className="hover:text-[#800020] underline"
        >
          Hubungi kami melalui WhatsApp.
        </a>
      </p>
    </div>
  )
}
