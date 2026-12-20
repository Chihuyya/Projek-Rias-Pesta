import React from 'react'
import { formatTanggalIndonesia } from '../../lib/utils'
import { formatRpWireframe, type AppRoute } from '../../lib/wireframeData'
import type { CreatedOrderContext } from './DataAcaraPage'

interface PesananBerhasilPageProps {
  orderCtx: CreatedOrderContext
  onNavigate: (route: AppRoute) => void
  onCheckOrder: (nomor: string, whatsapp: string) => void
}

export function PesananBerhasilPage({
  orderCtx,
  onNavigate,
  onCheckOrder,
}: PesananBerhasilPageProps) {
  const [copied, setCopied] = React.useState(false)
  const { created, namaPemesan, whatsapp, tanggalAcara, tanggalBelumPasti } =
    orderCtx
  const firstName = namaPemesan.split(' ')[0] || namaPemesan

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(created.nomor_pesanan).catch(() => {})
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div
      className="flex flex-col gap-[24px] items-start min-h-[620px] pb-[64px] pt-[56px] lg:pt-[72px] px-6 max-w-[880px] mx-auto w-full"
      data-node-id="3:24"
      data-name="Main"
    >
      <div className="bg-[#e7efe8] flex items-start px-[14px] py-[8px] w-full">
        <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#14532d] text-[11px] whitespace-pre">
          {'✓  PESANAN TERKIRIM'}
        </p>
      </div>

      <h1 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal text-[#1c1917] text-[36px] lg:text-[44px] leading-[1.25] w-full">
        <span className="block">Satu langkah lebih dekat</span>
        <span className="block">ke hari istimewa.</span>
      </h1>

      <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[15px] w-full">
        Terima kasih, {firstName}. Pesanan Anda telah dicatat dengan status{' '}
        <strong className="text-[#1c1917]">{created.status_pesanan}</strong>.
        Simpan nomor pesanan untuk memantau status dan pembayaran.
      </p>

      <div className="bg-white flex flex-col gap-[16px] items-start p-[24px] lg:p-[32px] w-full">
        <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[11px] w-full">
          NOMOR PESANAN
        </p>
        <div className="flex flex-col sm:flex-row gap-[16px] sm:gap-[32px] items-start sm:items-center justify-between w-full">
          <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#800020] text-[26px] lg:text-[30px]">
            {created.nomor_pesanan}
          </p>
          <button
            type="button"
            onClick={handleCopy}
            className="bg-[#faf7f2] border border-[#ded6cb] border-solid hover:bg-[#f3eee6] transition-colors cursor-pointer flex items-center justify-center px-[22px] py-[14px] rounded-[4px] shrink-0"
          >
            <span className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[13px] whitespace-nowrap">
              {copied ? 'Tersalin ✓' : 'Salin nomor'}
            </span>
          </button>
        </div>
        <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#6d655f] text-[13px] w-full">
          {created.status_pesanan}
        </p>
        <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#1c1917] text-[13px] w-full">
          WhatsApp {whatsapp} · Acara{' '}
          {formatTanggalIndonesia(tanggalAcara, tanggalBelumPasti)}
        </p>
        <div className="border-t border-[#ded6cb] pt-[12px] grid grid-cols-1 sm:grid-cols-3 gap-[12px] w-full text-[13px]">
          <div>
            <p className="text-[#6d655f] text-[11px]">Total biaya</p>
            <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#1c1917]">
              {formatRpWireframe(created.total_biaya)}
            </p>
          </div>
          <div>
            <p className="text-[#6d655f] text-[11px]">Nominal DP (50%)</p>
            <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#800020]">
              {formatRpWireframe(created.nominal_dp)}
            </p>
          </div>
          <div>
            <p className="text-[#6d655f] text-[11px]">Sisa pelunasan (50%)</p>
            <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#1c1917]">
              {formatRpWireframe(created.sisa_tagihan)}
            </p>
          </div>
        </div>
      </div>

      <h2 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[24px] w-full">
        Apa selanjutnya?
      </h2>

      <div className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[14px] w-full whitespace-pre-wrap">
        <p className="mb-0">{'01   Admin meninjau kebutuhan dan ketersediaan tanggal.'}</p>
        <p className="mb-0">{'02   Pantau konfirmasi melalui menu Cek pesanan.'}</p>
        <p>{'03   Setelah tervalidasi, instruksi pembayaran DP akan tersedia.'}</p>
      </div>

      <div className="flex flex-wrap gap-[16px] items-start w-full">
        <button
          type="button"
          onClick={() => onCheckOrder(created.nomor_pesanan, whatsapp)}
          className="bg-[#800020] hover:bg-[#660019] transition-colors cursor-pointer flex items-center justify-center px-[22px] py-[14px] rounded-[4px]"
          data-node-id="3:833"
        >
          <span className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[13px] text-white whitespace-nowrap">
            Lihat status pesanan →
          </span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('beranda')}
          className="bg-[#faf7f2] border border-[#ded6cb] border-solid hover:bg-[#f3eee6] transition-colors cursor-pointer flex items-center justify-center px-[22px] py-[14px] rounded-[4px]"
          data-node-id="3:835"
        >
          <span className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[13px] whitespace-nowrap">
            Kembali ke beranda
          </span>
        </button>
      </div>

      <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#800020] text-[12px] w-full">
        Belum perlu transfer. DP dibayar setelah validasi admin.
      </p>
    </div>
  )
}
