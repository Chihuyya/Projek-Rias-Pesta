import React from 'react'
import { apakahApiError, downloadInvoicePdf } from '../../lib/api'
import type { InvoiceResponse, PesananAksesResponse } from '../../lib/types'
import {
  formatTanggalIndonesia,
  getOrderItemJumlah,
  getStatusColorGroup,
} from '../../lib/utils'
import { formatRpWireframe, type AppRoute } from '../../lib/wireframeData'

interface InvoicePageProps {
  invoice: InvoiceResponse
  order: PesananAksesResponse | null
  whatsapp: string
  onNavigate: (route: AppRoute) => void
}

function invoiceStatusClasses(status: string): string {
  const g = getStatusColorGroup(status)
  if (g === 'tertiary') return 'bg-[#e7efe8] text-[#14532d]'
  if (g === 'error') return 'bg-[#fceaea] text-[#c62828]'
  return 'bg-[#eeeae4] text-[#6d655f]'
}

export function InvoicePage({
  invoice,
  order,
  whatsapp,
  onNavigate,
}: InvoicePageProps) {
  const [downloadingPdf, setDownloadingPdf] = React.useState(false)
  const [pdfError, setPdfError] = React.useState<string | null>(null)

  const handleDownloadPdf = async () => {
    if (downloadingPdf) return
    setDownloadingPdf(true)
    setPdfError(null)
    try {
      await downloadInvoicePdf(
        {
          nomor_pesanan: invoice.nomor_pesanan,
          nomor_whatsapp: whatsapp,
        },
        invoice.nomor_invoice
      )
    } catch (e) {
      setPdfError(
        apakahApiError(e)
          ? e.pesan
          : 'Layanan sedang bermasalah, coba lagi nanti'
      )
    } finally {
      setDownloadingPdf(false)
    }
  }

  return (
    <div
      className="flex flex-col gap-[32px] items-start min-h-[620px] pb-[64px] pt-[48px] px-6 lg:px-[64px] max-w-[1280px] mx-auto w-full"
      data-node-id="3:40"
      data-name="Main"
    >
      <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[11px] w-full no-print">
        <button
          type="button"
          onClick={() => onNavigate('cek-pesanan')}
          className="cursor-pointer hover:text-[#800020]"
        >
          CEK PESANAN
        </button>{' '}
        /{' '}
        {order && (
          <>
            <button
              type="button"
              onClick={() => onNavigate('rincian-dp')}
              className="cursor-pointer hover:text-[#800020]"
            >
              {order.nomor_pesanan}
            </button>{' '}
            /{' '}
          </>
        )}
        INVOICE
      </p>

      <div className="flex flex-col sm:flex-row gap-[16px] lg:gap-[24px] items-start sm:items-center justify-between w-full no-print">
        <h1 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[30px] lg:text-[38px] lg:w-[720px]">
          {invoice.status_pembayaran === 'Lunas'
            ? 'Semua tuntas, kenangan menetap.'
            : 'Rincian tagihan dan pembayaran Anda.'}
        </h1>
        <div className="flex flex-wrap gap-[10px] shrink-0">
          <button
            type="button"
            disabled
            aria-disabled="true"
            title="Pembayaran pelunasan dilakukan melalui halaman rincian pesanan setelah acara selesai"
            className="bg-[#e4ded6] text-[#736b63] cursor-not-allowed flex items-center justify-center px-[22px] py-[14px] rounded-[4px]"
          >
            <span className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[13px] whitespace-nowrap">
              Pelunasan
            </span>
          </button>
          <button
            type="button"
            disabled={downloadingPdf}
            onClick={handleDownloadPdf}
            className="bg-[#800020] hover:bg-[#660019] disabled:bg-[#e4ded6] disabled:text-[#6d655f] transition-colors cursor-pointer flex items-center justify-center px-[22px] py-[14px] rounded-[4px]"
          >
            <span className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-white text-[13px] whitespace-nowrap">
              {downloadingPdf ? 'Mengunduh PDF…' : 'Unduh PDF invoice ↓'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="bg-[#faf7f2] border border-[#ded6cb] border-solid hover:bg-[#f3eee6] transition-colors cursor-pointer flex items-center justify-center px-[22px] py-[14px] rounded-[4px]"
          >
            <span className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[13px] whitespace-nowrap">
              Cetak
            </span>
          </button>
        </div>
      </div>

      {pdfError && (
        <div
          role="alert"
          className="bg-[#fceaea] p-[16px] text-[#c62828] text-[13px] w-full no-print"
        >
          {pdfError}
        </div>
      )}

      {/* Dokumen invoice */}
      <div
        className="bg-white flex flex-col gap-[28px] items-start p-[24px] sm:p-[36px] lg:p-[48px] w-full"
        data-name="Dokumen invoice"
      >
        {/* Kepala invoice */}
        <div className="flex flex-col md:flex-row gap-[24px] lg:gap-[48px] items-start justify-between w-full">
          <div className="[word-break:break-word] flex flex-col font-normal gap-[6px] items-start w-full md:w-[650px]">
            <p className="font-['Playfair_Display:Regular'] leading-[1.25] text-[#800020] text-[36px] w-full">
              Rias Pesta
            </p>
            <p className="font-['Plus_Jakarta_Sans:Regular'] leading-[1.5] text-[#6d655f] text-[10px] w-full">
              WEDDING &amp; CELEBRATION
            </p>
          </div>
          <div className="flex flex-col gap-[8px] items-start w-full md:w-[358px] shrink-0">
            <p className="font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[26px] w-full">
              INVOICE
            </p>
            <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[13px] w-full">
              {invoice.nomor_invoice}
            </p>
            <div
              className={`flex items-start px-[12px] py-[6px] w-full ${invoiceStatusClasses(
                invoice.status_pembayaran
              )}`}
            >
              <span className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[11px] whitespace-nowrap">
                {invoice.status_pembayaran}
              </span>
            </div>
          </div>
        </div>

        {/* Penerima dan acara */}
        <div className="[word-break:break-word] grid grid-cols-1 md:grid-cols-2 font-normal gap-[24px] lg:gap-[48px] items-start w-full">
          <div className="flex flex-col gap-[8px] items-start">
            <p className="font-['Plus_Jakarta_Sans:Regular'] leading-[1.5] text-[#6d655f] text-[10px] w-full">
              DITAGIHKAN KEPADA
            </p>
            <p className="font-['Playfair_Display:Regular'] leading-[1.25] text-[#1c1917] text-[21px] w-full">
              {invoice.nama}
            </p>
            <div className="font-['Plus_Jakarta_Sans:Regular'] leading-[1.5] text-[#1c1917] text-[13px] w-full">
              <p className="mb-0">WhatsApp {whatsapp}</p>
              <p>Pesanan {invoice.nomor_pesanan}</p>
            </div>
          </div>
          <div className="flex flex-col gap-[8px] items-start">
            <p className="font-['Plus_Jakarta_Sans:Regular'] leading-[1.5] text-[#6d655f] text-[10px] w-full">
              RINCIAN ACARA
            </p>
            <p className="font-['Playfair_Display:Regular'] leading-[1.25] text-[#1c1917] text-[21px] w-full">
              {formatTanggalIndonesia(
                order?.tanggal_acara ?? invoice.tanggal_acara,
                order?.tanggal_belum_pasti
              )}
            </p>
            {order?.lokasi_acara && (
              <div className="font-['Plus_Jakarta_Sans:Regular'] leading-[1.5] text-[#1c1917] text-[13px] w-full">
                <p>{order.lokasi_acara}</p>
              </div>
            )}
          </div>
        </div>

        {/* Tabel layanan */}
        <div className="w-full overflow-x-auto">
          <div className="[word-break:break-word] flex flex-col items-start leading-[1.5] text-[13px] min-w-[600px] w-full">
            <div className="bg-[#efe9e0] border-[#ded6cb] border-b border-solid grid grid-cols-[minmax(180px,2.2fr)_minmax(80px,0.7fr)_minmax(110px,1.1fr)_minmax(110px,1.1fr)] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold gap-[16px] items-start p-[16px] text-[#6d655f] w-full">
              <p>Layanan</p>
              <p>Jumlah</p>
              <p>Harga satuan</p>
              <p>Subtotal</p>
            </div>
            {invoice.items.map((item, idx) => (
              <div
                key={`${item.nama}-${idx}`}
                className="border-[#ded6cb] border-b border-solid grid grid-cols-[minmax(180px,2.2fr)_minmax(80px,0.7fr)_minmax(110px,1.1fr)_minmax(110px,1.1fr)] font-['Plus_Jakarta_Sans:Regular'] font-normal gap-[16px] items-start p-[16px] text-[#1c1917] w-full"
              >
                <p>
                  {item.nama}
                  {item.jenis_item ? ` (${item.jenis_item})` : ''}
                </p>
                <p>{getOrderItemJumlah(item)}</p>
                <p>{formatRpWireframe(item.harga_satuan)}</p>
                <p>{formatRpWireframe(item.subtotal)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Rekap pembayaran */}
        <div className="[word-break:break-word] flex flex-col lg:flex-row gap-[28px] lg:gap-[48px] items-start justify-between w-full">
          <div className="flex flex-col font-normal gap-[12px] items-start w-full lg:w-[580px]">
            <p className="font-['Playfair_Display:Regular'] leading-[1.25] text-[#1c1917] text-[19px] w-full">
              Ketentuan pembayaran
            </p>
            <div className="font-['Plus_Jakarta_Sans:Regular'] leading-[1.5] text-[#6d655f] text-[13px] w-full">
              <p className="mb-0">
                DP 50% · {formatRpWireframe(invoice.nominal_dp)}
              </p>
              <p>
                Pelunasan 50% dibayar setelah acara selesai.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-[16px] items-start leading-[1.5] w-full lg:w-[428px] shrink-0">
            <div className="flex gap-[16px] items-start text-[13px] w-full">
              <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#6d655f] flex-1">
                Total harga
              </p>
              <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#1c1917] w-[185px] shrink-0">
                {formatRpWireframe(invoice.total_harga)}
              </p>
            </div>
            <div className="flex gap-[16px] items-start text-[13px] w-full">
              <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#6d655f] flex-1">
                Total dibayar
              </p>
              <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#1c1917] w-[185px] shrink-0">
                {formatRpWireframe(invoice.total_dibayar)}
              </p>
            </div>
            <div
              className={`flex flex-col gap-[8px] items-start p-[20px] w-full ${
                invoice.sisa_tagihan === 0
                  ? 'bg-[#e7efe8] text-[#14532d]'
                  : 'bg-[#efe9e0] text-[#1c1917]'
              }`}
            >
              <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[12px] w-full">
                Sisa tagihan
              </p>
              <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[26px] w-full">
                {formatRpWireframe(invoice.sisa_tagihan)} ·{' '}
                {invoice.status_pembayaran}
              </p>
            </div>
          </div>
        </div>

        <p className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[20px] w-full">
          Terima kasih telah mempercayakan hari istimewa Anda kepada Rias Pesta.
        </p>
      </div>
    </div>
  )
}
