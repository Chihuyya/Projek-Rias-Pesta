import React from 'react'
import { apakahApiError, kirimPesanan } from '../../lib/api'
import { hitungRingkasanKeranjang } from '../../lib/cart'
import type { CartItem, PesananCreatedResponse } from '../../lib/types'
import { apakahWAValid, bersihWA, buatKodeReferensi } from '../../lib/utils'
import { formatRpWireframe, type AppRoute } from '../../lib/wireframeData'

export interface CreatedOrderContext {
  created: PesananCreatedResponse
  namaPemesan: string
  whatsapp: string
  tanggalAcara: string | null
  tanggalBelumPasti: boolean
}

interface DataAcaraPageProps {
  items: CartItem[]
  onNavigate: (route: AppRoute) => void
  onOrderCreated: (ctx: CreatedOrderContext) => void
}

interface FieldErrors {
  nama?: string
  nomor_whatsapp?: string
  tanggal_acara?: string
  lokasi_acara?: string
  kebutuhan_acara?: string
  umum?: string
}

export function DataAcaraPage({
  items,
  onNavigate,
  onOrderCreated,
}: DataAcaraPageProps) {
  const [kodeReferensi] = React.useState<string>(() => buatKodeReferensi())
  const [nama, setNama] = React.useState('')
  const [whatsapp, setWhatsapp] = React.useState('')
  const [tanggal, setTanggal] = React.useState('')
  const [tanggalBelumPasti, setTanggalBelumPasti] = React.useState(false)
  const [lokasi, setLokasi] = React.useState('')
  const [kebutuhan, setKebutuhan] = React.useState('')
  const [errors, setErrors] = React.useState<FieldErrors>({})
  const [submitting, setSubmitting] = React.useState(false)

  const { totalEstimasi, estimasiDP, sisaPelunasan } =
    hitungRingkasanKeranjang(items)

  const hariIniIso = React.useMemo(() => {
    const d = new Date()
    const yyyy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    return `${yyyy}-${mm}-${dd}`
  }, [])

  const hasErrors = Object.values(errors).some(Boolean)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return

    const nextErrors: FieldErrors = {}
    if (!nama.trim()) {
      nextErrors.nama = 'Nama lengkap wajib diisi.'
    }

    const cleanWa = bersihWA(whatsapp)
    if (!apakahWAValid(cleanWa)) {
      nextErrors.nomor_whatsapp =
        'Masukkan nomor WhatsApp yang valid, diawali 08 (10–13 digit).'
    }

    if (!tanggalBelumPasti) {
      if (!tanggal) {
        nextErrors.tanggal_acara = 'Tanggal acara wajib diisi.'
      } else if (tanggal < hariIniIso) {
        nextErrors.tanggal_acara = 'Tanggal acara tidak boleh sudah berlalu.'
      }
    }

    if (!lokasi.trim()) {
      nextErrors.lokasi_acara = 'Lokasi acara wajib diisi.'
    }

    if (!kebutuhan.trim()) {
      nextErrors.kebutuhan_acara = 'Kebutuhan acara wajib diisi.'
    }

    if (items.length === 0) {
      nextErrors.umum = 'Keranjang Anda masih kosong.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setWhatsapp(cleanWa)
    setErrors({})
    setSubmitting(true)

    try {
      const created = await kirimPesanan({
        kode_referensi: kodeReferensi,
        nama: nama.trim(),
        nomor_whatsapp: cleanWa,
        tanggal_acara: tanggalBelumPasti ? null : tanggal,
        tanggal_belum_pasti: tanggalBelumPasti,
        lokasi_acara: lokasi.trim(),
        kebutuhan_acara: kebutuhan.trim(),
        items: items.map((i) => ({
          tipe: i.tipe,
          id: i.id,
          jumlah: i.jumlah,
        })),
      })

      onOrderCreated({
        created,
        namaPemesan: nama.trim(),
        whatsapp: cleanWa,
        tanggalAcara: tanggalBelumPasti ? null : tanggal,
        tanggalBelumPasti,
      })
    } catch (err) {
      if (apakahApiError(err)) {
        const key = err.error as keyof FieldErrors
        if (
          key === 'nama' ||
          key === 'nomor_whatsapp' ||
          key === 'tanggal_acara' ||
          key === 'lokasi_acara' ||
          key === 'kebutuhan_acara'
        ) {
          setErrors({ [key]: err.pesan })
        } else {
          setErrors({ umum: err.pesan })
        }
      } else {
        setErrors({ umum: 'Layanan sedang bermasalah, coba lagi nanti' })
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="flex flex-col gap-[32px] items-start min-h-[620px] pb-[64px] pt-[48px] px-6 lg:px-[64px] max-w-[1280px] mx-auto w-full"
      data-node-id="3:20"
      data-name="Main"
    >
      <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[11px] w-full">
        <button
          type="button"
          onClick={() => onNavigate('beranda')}
          className="cursor-pointer hover:text-[#800020]"
        >
          BERANDA
        </button>{' '}
        / PEMESANAN
      </p>

      <h1 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[34px] lg:text-[42px] w-full">
        Ceritakan rencana acara Anda.
      </h1>

      <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[14px] w-full">
        Kami akan meninjau kebutuhan dan mengonfirmasi ketersediaan tanggal
        melalui WhatsApp.
      </p>

      <div
        className="[word-break:break-word] flex flex-wrap gap-[16px] lg:gap-[40px] items-start leading-[1.5] text-[13px] w-full whitespace-pre"
        data-name="Tahapan pemesanan"
      >
        <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#800020]">
          {'01  Keranjang  —  02  Data acara'}
        </p>
        <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#6d655f]">
          {'03  Validasi admin  —  04  Pembayaran DP'}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-[32px] items-start w-full">
        {/* Form data acara */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white flex flex-col gap-[24px] items-start p-[24px] lg:p-[32px] w-full lg:w-[752px] shrink-0"
          data-name="Form data acara"
        >
          <h2 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[26px] w-full">
            Data pemesan &amp; acara
          </h2>

          <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[12px] w-full">
            Semua kolom bertanda * wajib diisi.
          </p>

          {hasErrors && (
            <div
              className="[word-break:break-word] bg-[#fceaea] flex flex-col gap-[6px] items-start leading-[1.5] p-[16px] text-[#c62828] w-full"
              role="alert"
              data-name="Peringatan validasi"
            >
              <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[13px] w-full">
                {errors.umum || 'Periksa kembali data Anda.'}
              </p>
              <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[12px] w-full">
                {errors.umum
                  ? 'Periksa koneksi atau status pesanan di Cek pesanan sebelum mencoba lagi.'
                  : 'Pesanan belum dikirim. Lengkapi kolom yang ditandai di bawah.'}
              </p>
            </div>
          )}

          {/* Nama & WhatsApp */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-[24px] items-start w-full">
            <div className="flex flex-col gap-[8px] items-start w-full">
              <label
                htmlFor="input-nama-lengkap"
                className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[12px] w-full"
              >
                Nama lengkap *
              </label>
              <input
                id="input-nama-lengkap"
                type="text"
                value={nama}
                onChange={(e) => {
                  setNama(e.target.value)
                  if (errors.nama) setErrors((p) => ({ ...p, nama: undefined }))
                }}
                placeholder="Nadia Putri"
                className={`bg-[#faf7f2] border border-solid font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] p-[14px] rounded-[4px] text-[#1c1917] text-[13px] w-full outline-none focus:border-[#800020] ${
                  errors.nama ? 'border-[#c62828]' : 'border-[#ded6cb]'
                }`}
              />
              {errors.nama && (
                <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#c62828] text-[11px] w-full">
                  {errors.nama}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-[8px] items-start w-full">
              <label
                htmlFor="input-whatsapp"
                className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[12px] w-full"
              >
                Nomor WhatsApp *
              </label>
              <input
                id="input-whatsapp"
                type="tel"
                value={whatsapp}
                onBlur={() => {
                  if (whatsapp.trim()) setWhatsapp(bersihWA(whatsapp))
                }}
                onChange={(e) => {
                  setWhatsapp(e.target.value)
                  if (errors.nomor_whatsapp)
                    setErrors((p) => ({ ...p, nomor_whatsapp: undefined }))
                }}
                placeholder="081200000001"
                className={`bg-[#faf7f2] border border-solid font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] p-[14px] rounded-[4px] text-[#1c1917] text-[13px] w-full outline-none focus:border-[#800020] ${
                  errors.nomor_whatsapp
                    ? 'border-[#c62828]'
                    : 'border-[#ded6cb]'
                }`}
              />
              {errors.nomor_whatsapp && (
                <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#c62828] text-[11px] w-full">
                  {errors.nomor_whatsapp}
                </p>
              )}
            </div>
          </div>

          {/* Tanggal & Rencana tanggal */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-[24px] items-start w-full">
            <div className="flex flex-col gap-[8px] items-start w-full">
              <label
                htmlFor="input-tanggal-acara"
                className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[12px] w-full"
              >
                Tanggal acara {!tanggalBelumPasti && '*'}
              </label>
              <input
                id="input-tanggal-acara"
                type="date"
                min={hariIniIso}
                disabled={tanggalBelumPasti}
                value={tanggalBelumPasti ? '' : tanggal}
                onChange={(e) => {
                  setTanggal(e.target.value)
                  if (errors.tanggal_acara)
                    setErrors((p) => ({ ...p, tanggal_acara: undefined }))
                }}
                className={`border border-solid font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] p-[14px] rounded-[4px] text-[13px] w-full outline-none focus:border-[#800020] ${
                  tanggalBelumPasti
                    ? 'bg-[#eeeae4] border-[#ded6cb] text-[#6d655f] cursor-not-allowed'
                    : errors.tanggal_acara
                      ? 'bg-[#faf7f2] border-[#c62828] text-[#1c1917]'
                      : 'bg-[#faf7f2] border-[#ded6cb] text-[#1c1917]'
                }`}
              />
              {errors.tanggal_acara && !tanggalBelumPasti && (
                <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#c62828] text-[11px] w-full">
                  {errors.tanggal_acara}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-[8px] items-start leading-[1.5] w-full">
              <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#1c1917] text-[12px] w-full">
                Rencana tanggal
              </p>
              <label className="cursor-pointer flex items-center gap-[8px] font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#1c1917] text-[13px] select-none">
                <input
                  type="checkbox"
                  checked={tanggalBelumPasti}
                  onChange={(e) => {
                    const checked = e.target.checked
                    setTanggalBelumPasti(checked)
                    if (checked) {
                      setTanggal('')
                      setErrors((p) => ({ ...p, tanggal_acara: undefined }))
                    }
                  }}
                  className="accent-[#800020] size-[14px] cursor-pointer"
                />
                <span>Tanggal belum pasti</span>
              </label>
              <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#6d655f] text-[11px] w-full">
                Jika dipilih, kolom tanggal dinonaktifkan dan status menjadi
                Menunggu Konfirmasi Tanggal.
              </p>
            </div>
          </div>

          {/* Lokasi acara */}
          <div className="flex flex-col gap-[8px] items-start w-full">
            <label
              htmlFor="input-lokasi"
              className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[12px] w-full"
            >
              Lokasi acara *
            </label>
            <textarea
              id="input-lokasi"
              value={lokasi}
              onChange={(e) => {
                setLokasi(e.target.value)
                if (errors.lokasi_acara)
                  setErrors((p) => ({ ...p, lokasi_acara: undefined }))
              }}
              placeholder="Jalan Melati No. 15, Pekanbaru"
              className={`bg-[#faf7f2] border border-solid font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] min-h-[112px] p-[14px] rounded-[4px] text-[#1c1917] text-[13px] w-full resize-y outline-none focus:border-[#800020] ${
                errors.lokasi_acara ? 'border-[#c62828]' : 'border-[#ded6cb]'
              }`}
            />
            {errors.lokasi_acara && (
              <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#c62828] text-[11px] w-full">
                {errors.lokasi_acara}
              </p>
            )}
          </div>

          {/* Kebutuhan acara */}
          <div className="flex flex-col gap-[8px] items-start w-full">
            <label
              htmlFor="input-kebutuhan"
              className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[12px] w-full"
            >
              Kebutuhan acara *
            </label>
            <textarea
              id="input-kebutuhan"
              value={kebutuhan}
              onChange={(e) => {
                setKebutuhan(e.target.value)
                if (errors.kebutuhan_acara)
                  setErrors((p) => ({ ...p, kebutuhan_acara: undefined }))
              }}
              placeholder="Resepsi pernikahan, tema warna busana, atau kebutuhan khusus lainnya"
              className={`bg-[#faf7f2] border border-solid font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] min-h-[112px] p-[14px] rounded-[4px] text-[#1c1917] placeholder:text-[#6d655f] text-[13px] w-full resize-y outline-none focus:border-[#800020] ${
                errors.kebutuhan_acara
                  ? 'border-[#c62828]'
                  : 'border-[#ded6cb]'
              }`}
            />
            {errors.kebutuhan_acara && (
              <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#c62828] text-[11px] w-full">
                {errors.kebutuhan_acara}
              </p>
            )}
          </div>

          {/* Info box */}
          <div className="[word-break:break-word] bg-[#efe9e0] flex flex-col gap-[8px] items-start leading-[1.5] p-[20px] w-full">
            <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#800020] text-[14px] w-full">
              Belum ada pembayaran pada tahap ini.
            </p>
            <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#6d655f] text-[12px] w-full">
              DP 50% baru dapat dibayar setelah pesanan divalidasi admin.
              Pelunasan dilakukan setelah acara selesai.
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting || items.length === 0}
            className={`flex items-center justify-center px-[22px] py-[14px] rounded-[4px] w-full transition-colors ${
              submitting || items.length === 0
                ? 'bg-[#e4ded6] cursor-not-allowed'
                : 'bg-[#800020] hover:bg-[#660019] cursor-pointer'
            }`}
            data-node-id="3:751"
          >
            <span
              className={`font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[13px] whitespace-nowrap ${
                submitting || items.length === 0
                  ? 'text-[#6d655f]'
                  : 'text-white'
              }`}
            >
              {submitting ? 'Mengirim pesanan…' : 'Kirim pesanan →'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('keranjang')}
            className="cursor-pointer font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#800020] text-[12px] hover:underline"
          >
            ← Kembali ke keranjang
          </button>
        </form>

        {/* Ringkasan pemesanan */}
        <aside
          className="[word-break:break-word] bg-[#efe9e0] flex flex-col gap-[18px] items-start p-[28px] w-full lg:w-[368px] shrink-0"
          data-name="Ringkasan pemesanan"
        >
          <h2 className="font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[25px] w-full">
            Pilihan Anda
          </h2>

          {items.map((item) => (
            <div
              key={`${item.tipe}-${item.id}`}
              className="font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#1c1917] text-[13px] w-full"
            >
              <p className="mb-0">{item.nama}</p>
              <p>
                {item.jumlah} {item.tipe === 'paket' ? 'paket' : 'unit'} ·{' '}
                {formatRpWireframe(item.harga * item.jumlah)}
              </p>
            </div>
          ))}

          <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[12px] w-full">
            Total estimasi
          </p>

          <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#800020] text-[25px] w-full">
            {formatRpWireframe(totalEstimasi)}
          </p>

          <div className="font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#1c1917] text-[12px] w-full whitespace-pre-wrap">
            <p className="mb-0">{`Estimasi DP (50%)  ${formatRpWireframe(estimasiDP)}`}</p>
            <p>{`Sisa pelunasan (50%)  ${formatRpWireframe(sisaPelunasan)}`}</p>
          </div>

          <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[11px] w-full">
            Pembayaran mengikuti hasil validasi admin.
          </p>
        </aside>
      </div>
    </div>
  )
}
