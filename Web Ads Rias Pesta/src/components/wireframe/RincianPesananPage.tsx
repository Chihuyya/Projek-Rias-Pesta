import React from 'react'
import {
  ambilInvoice,
  apakahApiError,
  cekPesanan,
  perbaikiDataAcara,
  unggahBukti,
} from '../../lib/api'
import type {
  InstruksiPembayaran,
  InvoiceResponse,
  PesananAksesResponse,
} from '../../lib/types'
import {
  formatTanggalIndonesia,
  getOrderItemJumlah,
  getRekeningBank,
  getRekeningPemilik,
  getStatusColorGroup,
  validasiBerkasBukti,
} from '../../lib/utils'
import {
  formatFileSizeId,
  formatRpWireframe,
  WHATSAPP_ADMIN_URL,
  type AppRoute,
} from '../../lib/wireframeData'

interface RincianPesananPageProps {
  order: PesananAksesResponse
  whatsapp: string
  onOrderUpdated: (updated: PesananAksesResponse) => void
  onOpenInvoice: (invoice: InvoiceResponse) => void
  onNavigate: (route: AppRoute) => void
}

function statusPillClasses(status: string): string {
  const group = getStatusColorGroup(status)
  if (group === 'error') return 'bg-[#fceaea] text-[#c62828]'
  if (group === 'primary') return 'bg-[#f1e4e7] text-[#800020]'
  if (group === 'tertiary') return 'bg-[#e7efe8] text-[#14532d]'
  return 'bg-[#eeeae4] text-[#6d655f]'
}

export function RincianPesananPage({
  order,
  whatsapp,
  onOrderUpdated,
  onOpenInvoice,
  onNavigate,
}: RincianPesananPageProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null)
  const [fileError, setFileError] = React.useState<string | null>(null)
  const [copiedIdx, setCopiedIdx] = React.useState<number | null>(null)
  const [uploading, setUploading] = React.useState(false)
  const [uploadSuccess, setUploadSuccess] = React.useState<string | null>(null)
  const [loadingInvoice, setLoadingInvoice] = React.useState(false)
  const [invoiceError, setInvoiceError] = React.useState<string | null>(null)
  const [editTanggal, setEditTanggal] = React.useState(order.tanggal_acara || '')
  const [editBelumPasti, setEditBelumPasti] = React.useState(
    Boolean(order.tanggal_belum_pasti)
  )
  const [editLokasi, setEditLokasi] = React.useState(order.lokasi_acara || '')
  const [editKebutuhan, setEditKebutuhan] = React.useState(
    order.kebutuhan_acara || ''
  )
  const [savingEdit, setSavingEdit] = React.useState(false)
  const [editError, setEditError] = React.useState<string | null>(null)
  const [editSuccess, setEditSuccess] = React.useState<string | null>(null)

  React.useEffect(() => {
    setEditTanggal(order.tanggal_acara || '')
    setEditBelumPasti(Boolean(order.tanggal_belum_pasti))
    setEditLokasi(order.lokasi_acara || '')
    setEditKebutuhan(order.kebutuhan_acara || '')
  }, [
    order.tanggal_acara,
    order.tanggal_belum_pasti,
    order.lokasi_acara,
    order.kebutuhan_acara,
  ])

  const hariIniIso = React.useMemo(() => {
    const d = new Date()
    const yyyy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    return `${yyyy}-${mm}-${dd}`
  }, [])

  const handleSaveDataAcara = async (e: React.FormEvent) => {
    e.preventDefault()
    if (savingEdit) return
    setEditError(null)
    setEditSuccess(null)

    if (!editBelumPasti) {
      if (!editTanggal) {
        setEditError('Tanggal acara wajib diisi.')
        return
      }
      if (editTanggal < hariIniIso) {
        setEditError('Tanggal acara tidak boleh sudah berlalu.')
        return
      }
    }
    if (!editLokasi.trim()) {
      setEditError('Lokasi acara wajib diisi.')
      return
    }
    if (!editKebutuhan.trim()) {
      setEditError('Kebutuhan acara wajib diisi.')
      return
    }

    setSavingEdit(true)
    try {
      const updated = await perbaikiDataAcara({
        nomor_pesanan: order.nomor_pesanan,
        nomor_whatsapp: whatsapp,
        tanggal_acara: editBelumPasti ? null : editTanggal,
        tanggal_belum_pasti: editBelumPasti,
        lokasi_acara: editLokasi.trim(),
        kebutuhan_acara: editKebutuhan.trim(),
      })
      onOrderUpdated(updated)
      setEditSuccess(
        'Perbaikan data acara berhasil dikirim. Pesanan kembali menunggu validasi admin.'
      )
    } catch (err) {
      setEditError(
        apakahApiError(err)
          ? err.pesan
          : 'Layanan sedang bermasalah, coba lagi nanti'
      )
    } finally {
      setSavingEdit(false)
    }
  }

  const bolehUnggah =
    order.dapat_unggah_dp === true || order.dapat_unggah_pelunasan === true
  const jenisTagihan = order.dapat_unggah_dp ? 'DP' : 'Pelunasan'
  const nominalTagihan = order.dapat_unggah_dp
    ? order.nominal_dp
    : order.sisa_tagihan

  // Daftar rekening tujuan aktif (hanya dipakai jika bolehUnggah === true)
  const daftarRekening: InstruksiPembayaran[] = React.useMemo(() => {
    if (!bolehUnggah) return []
    if (order.rekening_tujuan && order.rekening_tujuan.length > 0) {
      return order.rekening_tujuan
    }
    return order.instruksi_pembayaran ? [order.instruksi_pembayaran] : []
  }, [bolehUnggah, order.rekening_tujuan, order.instruksi_pembayaran])

  const handleCopyRekening = (norek: string, idx: number) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(norek).catch(() => {})
    }
    setCopiedIdx(idx)
    window.setTimeout(() => setCopiedIdx(null), 2000)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    setUploadSuccess(null)
    if (!file) {
      setSelectedFile(null)
      setFileError(null)
      return
    }
    const err = validasiBerkasBukti(file)
    if (err) {
      setSelectedFile(null)
      setFileError(err)
      return
    }
    setFileError(null)
    setSelectedFile(file)
  }

  const handleSendProof = async () => {
    if (uploading || !bolehUnggah) return
    const err = validasiBerkasBukti(selectedFile)
    if (err || !selectedFile) {
      setFileError(
        err || 'Silakan pilih berkas bukti pembayaran terlebih dahulu.'
      )
      return
    }

    const formData = new FormData()
    formData.append('nomor_pesanan', order.nomor_pesanan)
    formData.append('nomor_whatsapp', whatsapp)
    formData.append('jenis', jenisTagihan)
    formData.append('file', selectedFile)

    setUploading(true)
    setFileError(null)
    setUploadSuccess(null)

    try {
      const res = await unggahBukti(formData)
      setSelectedFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      setUploadSuccess(
        `Bukti ${jenisTagihan} berhasil dikirim (${res.status}).`
      )
      const terbaru = await cekPesanan({
        nomor_pesanan: order.nomor_pesanan,
        nomor_whatsapp: whatsapp,
      })
      onOrderUpdated(terbaru)
    } catch (e) {
      setFileError(
        apakahApiError(e)
          ? e.pesan
          : 'Layanan sedang bermasalah, coba lagi nanti'
      )
    } finally {
      setUploading(false)
    }
  }

  const handleOpenInvoice = async () => {
    if (loadingInvoice) return
    setLoadingInvoice(true)
    setInvoiceError(null)
    try {
      const inv = await ambilInvoice({
        nomor_pesanan: order.nomor_pesanan,
        nomor_whatsapp: whatsapp,
      })
      onOpenInvoice(inv)
    } catch (e) {
      setInvoiceError(
        apakahApiError(e)
          ? e.pesan
          : 'Layanan sedang bermasalah, coba lagi nanti'
      )
    } finally {
      setLoadingInvoice(false)
    }
  }

  return (
    <div
      className="flex flex-col gap-[32px] items-start min-h-[620px] pb-[64px] pt-[48px] px-6 lg:px-[64px] max-w-[1280px] mx-auto w-full"
      data-node-id={order.dapat_unggah_pelunasan ? '3:36' : '3:32'}
      data-name="Main"
    >
      <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[11px] w-full">
        <button
          type="button"
          onClick={() => onNavigate('cek-pesanan')}
          className="cursor-pointer hover:text-[#800020]"
        >
          CEK PESANAN
        </button>{' '}
        / {order.nomor_pesanan}
      </p>

      <div className="flex flex-col sm:flex-row gap-[16px] items-start sm:items-center justify-between w-full">
        <h1 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[32px] lg:text-[40px]">
          {order.dapat_unggah_pelunasan
            ? 'Sempurnakan akhir cerita Anda.'
            : 'Rencana indah Anda, dalam satu tempat.'}
        </h1>
        <button
          type="button"
          disabled={loadingInvoice}
          onClick={handleOpenInvoice}
          className="bg-[#faf7f2] border border-[#ded6cb] border-solid hover:bg-[#f3eee6] transition-colors cursor-pointer flex items-center justify-center px-[20px] py-[12px] rounded-[4px] shrink-0"
        >
          <span className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[13px] text-[#1c1917] whitespace-nowrap">
            {loadingInvoice ? 'Memuat invoice…' : 'Lihat invoice →'}
          </span>
        </button>
      </div>

      {invoiceError && (
        <div
          role="alert"
          className="bg-[#efe9e0] p-[16px] text-[#1c1917] text-[13px] w-full"
        >
          {invoiceError}
        </div>
      )}

      {/* Status utama */}
      <div className="flex flex-wrap gap-[12px] items-start w-full">
        <div
          className={`flex items-start px-[12px] py-[6px] ${statusPillClasses(
            order.status_pesanan
          )}`}
        >
          <span className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[11px] whitespace-nowrap">
            Pesanan: {order.status_pesanan}
          </span>
        </div>
        <div
          className={`flex items-start px-[12px] py-[6px] ${statusPillClasses(
            order.status_dp
          )}`}
        >
          <span className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[11px] whitespace-nowrap">
            DP: {order.status_dp}
          </span>
        </div>
        <div
          className={`flex items-start px-[12px] py-[6px] ${statusPillClasses(
            order.status_pelunasan
          )}`}
        >
          <span className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[11px] whitespace-nowrap">
            Pelunasan: {order.status_pelunasan}
          </span>
        </div>
      </div>

      {/* Catatan status & penolakan dari admin */}
      {order.alasan_status && (
        <div
          role="alert"
          className={`p-[20px] w-full ${
            order.status_pesanan === 'Ditolak'
              ? 'bg-[#fceaea] text-[#c62828]'
              : 'bg-[#f1e4e7] text-[#800020]'
          }`}
        >
          <p className="font-['Plus_Jakarta_Sans:SemiBold'] text-[13px]">
            Catatan Admin ({order.status_pesanan})
          </p>
          <p className="font-['Plus_Jakarta_Sans:Regular'] text-[13px] text-[#1c1917] mt-1">
            {order.alasan_status}
          </p>
        </div>
      )}

      {order.alasan_penolakan && (
        <div
          role="alert"
          className="bg-[#fceaea] p-[20px] text-[#c62828] w-full"
        >
          <p className="font-['Plus_Jakarta_Sans:SemiBold'] text-[13px]">
            Bukti Pembayaran Ditolak — Mohon Unggah Ulang
          </p>
          <p className="font-['Plus_Jakarta_Sans:Regular'] text-[13px] text-[#1c1917] mt-1">
            {order.alasan_penolakan}
          </p>
          <p className="font-['Plus_Jakarta_Sans:Regular'] text-[12px] text-[#57534e] mt-2">
            Jika memerlukan klarifikasi, silakan{' '}
            <a
              href={WHATSAPP_ADMIN_URL}
              target="_blank"
              rel="noreferrer"
              className="text-[#800020] underline hover:text-[#660019]"
            >
              hubungi Administrator Rias Pesta melalui WhatsApp
            </a>
            .
          </p>
        </div>
      )}

      {uploadSuccess && (
        <div className="bg-[#e7efe8] p-[18px] text-[#14532d] text-[13px] w-full">
          {uploadSuccess}
        </div>
      )}

      {editSuccess && (
        <div className="bg-[#e7efe8] p-[18px] text-[#14532d] text-[13px] w-full">
          {editSuccess}
        </div>
      )}

      {order.status_pesanan === 'Perlu Klarifikasi' && (
        <form
          onSubmit={handleSaveDataAcara}
          className="bg-white border border-[#ded6cb] flex flex-col gap-[16px] p-[24px] lg:p-[28px] w-full"
        >
          <div className="flex flex-col gap-[4px]">
            <h2 className="font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[24px]">
              Perbaiki data acara
            </h2>
            <p className="font-['Plus_Jakarta_Sans:Regular'] text-[13px] text-[#6d655f]">
              Sesuaikan data acara berdasarkan catatan admin di atas, lalu kirim
              ulang untuk divalidasi.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-[16px] w-full">
            <div className="flex flex-col gap-[6px]">
              <label className="font-['Plus_Jakarta_Sans:SemiBold'] text-[12px] text-[#1c1917]">
                Tanggal acara
              </label>
              <input
                type="date"
                min={hariIniIso}
                disabled={editBelumPasti}
                value={editTanggal}
                onChange={(e) => setEditTanggal(e.target.value)}
                className="bg-[#faf7f2] border border-[#ded6cb] rounded-[4px] px-[14px] py-[10px] text-[13px] text-[#1c1917] disabled:opacity-50"
              />
              <label className="flex items-center gap-[8px] text-[12px] text-[#6d655f] cursor-pointer mt-1">
                <input
                  type="checkbox"
                  checked={editBelumPasti}
                  onChange={(e) => {
                    setEditBelumPasti(e.target.checked)
                    if (e.target.checked) setEditTanggal('')
                  }}
                />
                Tanggal belum pasti
              </label>
            </div>

            <div className="flex flex-col gap-[6px]">
              <label className="font-['Plus_Jakarta_Sans:SemiBold'] text-[12px] text-[#1c1917]">
                Lokasi acara
              </label>
              <input
                type="text"
                value={editLokasi}
                onChange={(e) => setEditLokasi(e.target.value)}
                className="bg-[#faf7f2] border border-[#ded6cb] rounded-[4px] px-[14px] py-[10px] text-[13px] text-[#1c1917]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-[6px] w-full">
            <label className="font-['Plus_Jakarta_Sans:SemiBold'] text-[12px] text-[#1c1917]">
              Kebutuhan acara
            </label>
            <textarea
              rows={3}
              value={editKebutuhan}
              onChange={(e) => setEditKebutuhan(e.target.value)}
              className="bg-[#faf7f2] border border-[#ded6cb] rounded-[4px] px-[14px] py-[10px] text-[13px] text-[#1c1917] resize-y"
            />
          </div>

          {editError && (
            <p role="alert" className="text-[12px] text-[#c62828] font-medium">
              {editError}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingEdit}
              className="bg-[#800020] hover:bg-[#660019] disabled:bg-[#e4ded6] disabled:text-[#6d655f] transition-colors cursor-pointer px-[22px] py-[12px] rounded-[4px] font-['Plus_Jakarta_Sans:SemiBold'] text-[13px] text-white"
            >
              {savingEdit ? 'Menyimpan…' : 'Kirim perbaikan data'}
            </button>
          </div>
        </form>
      )}

      {/* Perjalanan pesanan */}
      <div className="[word-break:break-word] bg-[#efe9e0] grid grid-cols-2 lg:grid-cols-4 font-['Plus_Jakarta_Sans:SemiBold'] font-semibold gap-[24px] items-start leading-[1.5] p-[24px] w-full">
        <div className="flex flex-col gap-[8px] items-start">
          <p className="text-[#6d655f] text-[10px]">01 / PESANAN</p>
          <p className="text-[#1c1917] text-[13px]">{order.status_pesanan}</p>
        </div>
        <div className="flex flex-col gap-[8px] items-start">
          <p className="text-[#6d655f] text-[10px]">02 / DP</p>
          <p className="text-[#1c1917] text-[13px]">{order.status_dp}</p>
        </div>
        <div className="flex flex-col gap-[8px] items-start">
          <p className="text-[#6d655f] text-[10px]">03 / ACARA</p>
          <p className="text-[#1c1917] text-[13px]">
            {formatTanggalIndonesia(
              order.tanggal_acara,
              order.tanggal_belum_pasti
            )}
          </p>
        </div>
        <div className="flex flex-col gap-[8px] items-start">
          <p className="text-[#6d655f] text-[10px]">04 / PELUNASAN</p>
          <p className="text-[#1c1917] text-[13px]">{order.status_pelunasan}</p>
        </div>
      </div>

      {/* Detail dan pembayaran */}
      <div className="flex flex-col lg:flex-row gap-[32px] items-start w-full">
        {/* Left column */}
        <div className="flex flex-col gap-[24px] items-start flex-1 min-w-0 w-full">
          {/* Data acara */}
          <div className="[word-break:break-word] bg-white flex flex-col gap-[16px] items-start p-[24px] lg:p-[28px] w-full">
            <h2 className="font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[27px] w-full">
              Hari istimewa {order.nama}
            </h2>
            {[
              ['Nomor pesanan', order.nomor_pesanan],
              ['WhatsApp', whatsapp],
              [
                'Tanggal acara',
                formatTanggalIndonesia(
                  order.tanggal_acara,
                  order.tanggal_belum_pasti
                ),
              ],
              ['Lokasi', order.lokasi_acara],
              ['Kebutuhan', order.kebutuhan_acara || '-'],
            ].map(([label, val]) => (
              <div
                key={label}
                className="flex flex-col sm:flex-row gap-[4px] sm:gap-[16px] items-start leading-[1.5] text-[13px] w-full"
              >
                <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#6d655f] sm:w-[220px] shrink-0">
                  {label}
                </p>
                <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#1c1917] flex-1">
                  {val}
                </p>
              </div>
            ))}
          </div>

          {/* Rincian layanan */}
          <div className="[word-break:break-word] bg-white flex flex-col gap-[18px] items-start p-[24px] lg:p-[28px] w-full">
            <h2 className="font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[25px] w-full">
              Rincian layanan
            </h2>
            {order.items.map((item, idx) => {
              const jumlah = getOrderItemJumlah(item)
              return (
                <div
                  key={`${item.nama}-${idx}`}
                  className="flex flex-col sm:flex-row gap-[4px] sm:gap-[16px] items-start leading-[1.5] text-[13px] w-full"
                >
                  <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#6d655f] sm:w-[320px] shrink-0">
                    {item.nama}
                    {item.jenis_item ? ` (${item.jenis_item})` : ''} · {jumlah} ×{' '}
                    {formatRpWireframe(item.harga_satuan)}
                  </p>
                  <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#1c1917] flex-1">
                    {formatRpWireframe(item.subtotal)}
                  </p>
                </div>
              )
            })}
            <div className="border-t border-[#ded6cb] pt-[12px] flex flex-col sm:flex-row gap-[4px] sm:gap-[16px] items-start leading-[1.5] text-[13px] w-full">
              <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#6d655f] sm:w-[320px] shrink-0">
                Total biaya pesanan
              </p>
              <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#1c1917] flex-1">
                {formatRpWireframe(order.total_biaya)}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-[4px] sm:gap-[16px] items-start leading-[1.5] text-[13px] w-full">
              <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#6d655f] sm:w-[320px] shrink-0">
                DP (50%)
              </p>
              <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#800020] flex-1">
                {formatRpWireframe(order.nominal_dp)}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-[4px] sm:gap-[16px] items-start leading-[1.5] text-[13px] w-full">
              <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#6d655f] sm:w-[320px] shrink-0">
                Sisa tagihan pelunasan
              </p>
              <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#1c1917] flex-1">
                {formatRpWireframe(order.sisa_tagihan)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('cek-pesanan')}
            className="bg-[#faf7f2] border border-[#ded6cb] border-solid hover:bg-[#f3eee6] transition-colors cursor-pointer flex items-center justify-center px-[22px] py-[14px] rounded-[4px] w-full"
          >
            <span className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[13px] whitespace-nowrap">
              ← Kembali ke cek pesanan
            </span>
          </button>
        </div>

        {/* Right column — Tampilkan daftar rekening & form upload HANYA jika dapat_unggah_dp || dapat_unggah_pelunasan */}
        {bolehUnggah ? (
          <aside className="bg-white flex flex-col gap-[20px] items-start p-[24px] lg:p-[28px] w-full lg:w-[400px] shrink-0">
            <h2 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[28px] w-full">
              {order.dapat_unggah_dp ? 'DP 50%' : 'Pelunasan 50%'}
            </h2>

            <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#800020] text-[30px] w-full">
              {formatRpWireframe(nominalTagihan)}
            </p>

            <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[12px] w-full">
              {order.alasan_penolakan
                ? 'Jika transfer sudah berhasil, unggah ulang foto atau PDF bukti transfer yang lebih jelas ke salah satu rekening resmi berikut:'
                : 'Transfer sesuai nominal tagihan ke salah satu rekening aktif berikut:'}
            </p>

            {daftarRekening.length > 0 ? (
              daftarRekening.map((rek, idx) => {
                const bankName = getRekeningBank(rek)
                const pemilik = getRekeningPemilik(rek)
                return (
                  <div
                    key={`${rek.nomor_rekening}-${idx}`}
                    className="[word-break:break-word] bg-[#efe9e0] flex flex-col gap-[8px] items-start leading-[1.5] p-[20px] w-full"
                    data-name="Rekening tujuan"
                  >
                    <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#6d655f] text-[10px] w-full">
                      {bankName.toUpperCase()} · REKENING TUJUAN
                    </p>
                    <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#1c1917] text-[22px] w-full">
                      {rek.nomor_rekening}
                    </p>
                    <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#6d655f] text-[12px] w-full">
                      a.n. {pemilik}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleCopyRekening(rek.nomor_rekening, idx)}
                      className="cursor-pointer font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#800020] text-[12px] hover:underline"
                    >
                      {copiedIdx === idx
                        ? 'Nomor rekening tersalin ✓'
                        : 'Salin nomor rekening'}
                    </button>
                  </div>
                )
              })
            ) : (
              <div className="[word-break:break-word] bg-[#efe9e0] flex flex-col gap-[8px] items-start leading-[1.5] p-[20px] w-full">
                <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#6d655f] text-[10px] w-full">
                  REKENING TUJUAN
                </p>
                <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#6d655f] text-[12px] w-full">
                  Daftar rekening tujuan belum tersedia dari server. Hubungi admin
                  Rias Pesta melalui WhatsApp.
                </p>
              </div>
            )}

            <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[15px] w-full">
              Unggah bukti pembayaran {jenisTagihan}
            </p>

            <div
              className="bg-[#faf7f2] border border-[#ded6cb] border-dashed flex flex-col gap-[10px] items-start p-[24px] rounded-[4px] w-full"
              data-name="Area unggah bukti"
            >
              <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#800020] text-[15px] w-full whitespace-pre-wrap">
                {selectedFile
                  ? `✓  ${selectedFile.name}`
                  : '↑  Pilih bukti transfer'}
              </p>
              <div className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[12px] w-full">
                {selectedFile ? (
                  <p>{formatFileSizeId(selectedFile.size)} · Siap dikirim</p>
                ) : (
                  <>
                    <p className="mb-0">JPG, JPEG, PNG, atau PDF</p>
                    <p>Maksimal 5 MB per berkas (1 file).</p>
                  </>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="bg-[#faf7f2] border border-[#ded6cb] border-solid hover:bg-[#f3eee6] transition-colors cursor-pointer flex items-center justify-center px-[22px] py-[14px] rounded-[4px] w-full"
              >
                <span className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[13px] whitespace-nowrap">
                  {selectedFile ? 'Ganti berkas' : 'Pilih berkas'}
                </span>
              </button>
            </div>

            {fileError && (
              <div
                className="[word-break:break-word] bg-[#fceaea] flex flex-col gap-[6px] items-start leading-[1.5] p-[16px] text-[#c62828] w-full"
                role="alert"
              >
                <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[13px]">
                  Gagal mengunggah bukti
                </p>
                <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[12px]">
                  {fileError}
                </p>
              </div>
            )}

            <button
              type="button"
              disabled={uploading}
              onClick={handleSendProof}
              className={`flex items-center justify-center px-[22px] py-[14px] rounded-[4px] w-full transition-colors ${
                uploading
                  ? 'bg-[#e4ded6] cursor-not-allowed'
                  : 'bg-[#800020] hover:bg-[#660019] cursor-pointer'
              }`}
            >
              <span
                className={`font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[13px] whitespace-nowrap ${
                  uploading ? 'text-[#6d655f]' : 'text-white'
                }`}
              >
                {uploading
                  ? 'Mengirim bukti…'
                  : `Kirim bukti ${jenisTagihan.toLowerCase()}`}
              </span>
            </button>

            <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[11px] w-full">
              Bukti akan diperiksa admin. Status berubah menjadi Menunggu
              Verifikasi setelah terkirim.
            </p>
          </aside>
        ) : (
          <aside className="bg-[#efe9e0] flex flex-col gap-[16px] items-start p-[24px] lg:p-[28px] w-full lg:w-[400px] shrink-0">
            <h2 className="font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[24px] w-full">
              Informasi pembayaran
            </h2>
            {order.status_pelunasan === 'Lunas' ? (
              <p className="font-['Plus_Jakarta_Sans:Regular'] text-[13px] text-[#14532d] leading-[1.5]">
                Seluruh tagihan pesanan ini telah lunas. Anda dapat membuka atau
                mengunduh dokumen invoice melalui tombol Lihat invoice di atas.
              </p>
            ) : order.status_dp === 'Menunggu Verifikasi' ||
              order.status_pelunasan === 'Menunggu Verifikasi' ? (
              <p className="font-['Plus_Jakarta_Sans:Regular'] text-[13px] text-[#6d655f] leading-[1.5]">
                Bukti pembayaran sudah diterima dan berstatus{' '}
                <strong className="text-[#1c1917]">Menunggu Verifikasi</strong>{' '}
                admin Rias Pesta.
              </p>
            ) : order.status_pesanan === 'DP Terbayar' ? (
              <p className="font-['Plus_Jakarta_Sans:Regular'] text-[13px] text-[#6d655f] leading-[1.5]">
                DP 50% sudah terverifikasi. Kolom unggah pelunasan dan daftar
                rekening akan terbuka setelah acara selesai.
              </p>
            ) : (
              <p className="font-['Plus_Jakarta_Sans:Regular'] text-[13px] text-[#6d655f] leading-[1.5]">
                Daftar rekening tujuan dan kolom unggah bukti pembayaran belum
                ditampilkan karena status pesanan saat ini adalah{' '}
                <strong className="text-[#1c1917]">
                  {order.status_pesanan}
                </strong>
                .
              </p>
            )}
          </aside>
        )}
      </div>
    </div>
  )
}
