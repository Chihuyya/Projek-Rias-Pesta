import React from 'react'
import { apakahApiError, getDetailPaket } from '../../lib/api'
import type { CartItem, PaketDetailResponse } from '../../lib/types'
import {
  ASSETS,
  formatRpWireframe,
  resolveGambarUrl,
  WHATSAPP_ADMIN_URL,
  type AppRoute,
  type SelectedCatalogItem,
} from '../../lib/wireframeData'

interface DetailPaketPageProps {
  selectedItem: SelectedCatalogItem | null
  onNavigate: (route: AppRoute) => void
  onAddToCart: (item: Omit<CartItem, 'jumlah'>) => void
}

export function DetailPaketPage({
  selectedItem,
  onNavigate,
  onAddToCart,
}: DetailPaketPageProps) {
  const [detailPaket, setDetailPaket] =
    React.useState<PaketDetailResponse | null>(null)
  const [loading, setLoading] = React.useState(false)
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!selectedItem || selectedItem.tipe !== 'paket') {
      setDetailPaket(null)
      setErrorMsg(null)
      setLoading(false)
      return
    }

    let active = true
    setLoading(true)
    setErrorMsg(null)

    getDetailPaket(selectedItem.paket.id)
      .then((res) => {
        if (active) setDetailPaket(res)
      })
      .catch((err) => {
        if (active) {
          setErrorMsg(
            apakahApiError(err)
              ? err.pesan
              : 'Layanan sedang bermasalah, coba lagi nanti'
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [selectedItem])

  if (!selectedItem) {
    return (
      <div className="flex flex-col gap-[24px] items-start min-h-[620px] pb-[64px] pt-[48px] px-6 lg:px-[64px] max-w-[1280px] mx-auto w-full">
        <p className="font-['Plus_Jakarta_Sans:Regular'] text-[14px] text-[#6d655f]">
          Silakan pilih paket atau layanan dari katalog terlebih dahulu.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('katalog')}
          className="bg-[#800020] text-white cursor-pointer px-[22px] py-[14px] rounded-[4px] font-['Plus_Jakarta_Sans:SemiBold'] text-[13px]"
        >
          Buka Katalog →
        </button>
      </div>
    )
  }

  const isPaket = selectedItem.tipe === 'paket'
  const baseData = isPaket ? detailPaket || selectedItem.paket : selectedItem.produk
  const nama = baseData.nama
  const kategori = baseData.kategori || (isPaket ? 'Paket' : 'Sewa Baju')
  const deskripsi = baseData.deskripsi
  const fasilitas = baseData.fasilitas
  const layanan = baseData.layanan
  const harga = baseData.harga
  const tersedia = baseData.tersedia
  const gambar = resolveGambarUrl(baseData.gambar_url, kategori)
  const kursi = isPaket ? (detailPaket?.kursi ?? selectedItem.paket.kursi) : null
  const isi = isPaket ? detailPaket?.isi || [] : []
  const estimasiDp = Math.round(harga * 0.5)

  const fasilitasList = React.useMemo(() => {
    if (!fasilitas?.trim()) return []
    return fasilitas
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  }, [fasilitas])

  const groupedIsi = React.useMemo(() => {
    const groups = new Map<string, typeof isi>()
    for (const item of isi) {
      const key = item.kategori?.trim() || 'Lainnya'
      const existing = groups.get(key)
      if (existing) {
        existing.push(item)
      } else {
        groups.set(key, [item])
      }
    }
    return Array.from(groups.entries())
  }, [isi])

  const showFasilitasFallback =
    fasilitasList.length > 0 && (!isPaket || (!loading && isi.length === 0))

  const handleAdd = () => {
    if (!tersedia) return
    onAddToCart({
      tipe: selectedItem.tipe,
      id: baseData.id,
      nama,
      kategoriLabel: kategori,
      harga,
      gambar_url: gambar,
    })
  }

  return (
    <div
      className="flex flex-col gap-[32px] items-start min-h-[620px] pb-[64px] pt-[48px] px-6 lg:px-[64px] max-w-[1280px] mx-auto w-full"
      data-node-id="3:12"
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
        /{' '}
        <button
          type="button"
          onClick={() => onNavigate('katalog')}
          className="cursor-pointer hover:text-[#800020]"
        >
          KATALOG
        </button>{' '}
        / {nama.toUpperCase()}
      </p>

      {errorMsg && (
        <div className="bg-[#fceaea] p-[18px] text-[#c62828] w-full text-[13px]">
          {errorMsg}
        </div>
      )}

      <div
        className="grid grid-cols-1 lg:grid-cols-12 gap-[32px] lg:gap-[48px] items-start w-full"
        data-node-id="3:637"
        data-name="Pengenalan paket"
      >
        {/* Foto */}
        <div className="lg:col-span-6 w-full">
          <div className="h-[340px] sm:h-[440px] lg:h-[500px] relative w-full rounded-[4px] overflow-hidden bg-[#efe9e0]">
            <img
              alt={nama}
              className="absolute inset-0 max-w-none object-cover size-full"
              src={gambar || ASSETS.houseWedding}
            />
          </div>
        </div>

        {/* Informasi ringkas paket / produk */}
        <div className="lg:col-span-6 flex flex-col gap-[18px] items-start w-full">
          <div className="flex flex-wrap gap-[8px] items-center w-full">
            <div className="bg-[#f1e4e7] flex items-start px-[12px] py-[6px] rounded-[3px]">
              <span className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#800020] text-[11px] uppercase whitespace-nowrap">
                {kategori}
              </span>
            </div>
            {typeof kursi === 'number' && kursi > 0 && (
              <div className="bg-[#efe9e0] flex items-start px-[12px] py-[6px] rounded-[3px]">
                <span className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[11px] whitespace-nowrap">
                  {kursi} kursi tamu
                </span>
              </div>
            )}
            {!tersedia && (
              <div className="bg-[#fceaea] flex items-start px-[12px] py-[6px] rounded-[3px]">
                <span className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#c62828] text-[11px] whitespace-nowrap">
                  Tidak Tersedia
                </span>
              </div>
            )}
          </div>

          <h1 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal text-[#1c1917] text-[34px] lg:text-[42px] leading-[1.2] w-full">
            {nama}
          </h1>

          <div className="flex flex-wrap items-baseline gap-x-[12px] gap-y-[4px] w-full pb-[4px] border-b border-[#e6dfd5]">
            <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.3] text-[#800020] text-[30px]">
              {formatRpWireframe(harga)}
            </p>
            <span className="font-['Plus_Jakarta_Sans:Regular'] text-[#6d655f] text-[12px]">
              {isPaket ? 'Harga paket' : 'Harga layanan'}
            </span>
          </div>

          {deskripsi?.trim() && (
            <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.65] text-[#4a433d] text-[14px] w-full">
              {deskripsi}
            </p>
          )}

          {showFasilitasFallback && (
            <div className="bg-white p-[16px] w-full border border-[#ded6cb] rounded-[4px]">
              <p className="font-['Plus_Jakarta_Sans:SemiBold'] text-[11px] tracking-[0.06em] text-[#800020] uppercase mb-[10px]">
                Fasilitas Termasuk
              </p>
              <div className="flex flex-wrap gap-[6px]">
                {fasilitasList.map((item, idx) => (
                  <span
                    key={`${item}-${idx}`}
                    className="bg-[#faf7f2] border border-[#e6dfd5] px-[10px] py-[4px] rounded-[3px] font-['Plus_Jakarta_Sans:Regular'] text-[12px] text-[#1c1917] leading-[1.4]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}

          {layanan?.trim() && (
            <div className="bg-white p-[16px] w-full border border-[#ded6cb] rounded-[4px]">
              <p className="font-['Plus_Jakarta_Sans:SemiBold'] text-[11px] tracking-[0.06em] text-[#800020] uppercase mb-[4px]">
                Layanan Termasuk
              </p>
              <p className="font-['Plus_Jakarta_Sans:Regular'] text-[13px] text-[#1c1917] leading-[1.6]">
                {layanan}
              </p>
            </div>
          )}

          {isPaket && !loading && isi.length > 0 && (
            <div className="bg-[#f6f1ea] px-[16px] py-[12px] rounded-[4px] border border-[#e6dfd5] w-full flex items-center justify-between gap-[12px]">
              <span className="font-['Plus_Jakarta_Sans:Regular'] text-[13px] text-[#4a433d]">
                Total kelengkapan paket ini
              </span>
              <span className="font-['Plus_Jakarta_Sans:SemiBold'] text-[13px] text-[#800020] whitespace-nowrap">
                {isi.length} item · {groupedIsi.length} kategori ↓
              </span>
            </div>
          )}

          <button
            type="button"
            disabled={!tersedia}
            onClick={handleAdd}
            className={`flex items-center justify-center px-[22px] py-[14px] rounded-[4px] w-full transition-colors ${tersedia
                ? 'bg-[#800020] hover:bg-[#660019] cursor-pointer text-white'
                : 'bg-[#e4ded6] cursor-not-allowed text-[#736b63]'
              }`}
            data-node-id="3:657"
          >
            <span className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[13px] text-left whitespace-nowrap">
              {tersedia ? 'Tambahkan ke keranjang →' : 'Tidak Tersedia'}
            </span>
          </button>

          <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[12px] w-full">
            Dalam satu pesanan, Anda bisa menambahkan lebih dari satu paket dan
            produk.
          </p>
        </div>
      </div>

      {/* Rincian isi paket terstruktur per kategori */}
      {isPaket && (
        <section className="flex flex-col gap-[20px] w-full pt-[8px]">
          <div className="flex flex-wrap items-baseline justify-between gap-[12px] border-b border-[#ded6cb] pb-[12px] w-full">
            <h2 className="font-['Playfair_Display:Regular'] font-normal text-[#1c1917] text-[26px] lg:text-[28px] leading-[1.25]">
              Yang termasuk dalam paket
            </h2>
            {!loading && isi.length > 0 && (
              <span className="font-['Plus_Jakarta_Sans:Regular'] text-[13px] text-[#6d655f]">
                {isi.length} perlengkapan dalam {groupedIsi.length} kategori
              </span>
            )}
          </div>

          {loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px] w-full">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="bg-white border border-[#ded6cb] rounded-[4px] p-[24px] h-[180px] animate-pulse"
                />
              ))}
            </div>
          )}

          {!loading && isi.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px] items-start w-full">
              {groupedIsi.map(([katNama, items]) => (
                <div
                  key={katNama}
                  className="bg-white border border-[#ded6cb] rounded-[4px] p-[20px] lg:p-[24px] flex flex-col gap-[14px] w-full"
                >
                  <div className="flex items-center justify-between gap-[12px] pb-[10px] border-b border-[#efe9e0]">
                    <h3 className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[12px] tracking-[0.06em] text-[#800020] uppercase">
                      {katNama}
                    </h3>
                    <span className="bg-[#f1e4e7] text-[#800020] px-[8px] py-[2px] rounded-[3px] font-['Plus_Jakarta_Sans:SemiBold'] text-[11px]">
                      {items.length} item
                    </span>
                  </div>

                  <ul className="flex flex-col gap-[10px] w-full">
                    {items.map((item, idx) => (
                      <li
                        key={`${item.nama}-${idx}`}
                        className="flex items-start justify-between gap-[12px] text-[13px] leading-[1.5]"
                      >
                        <div className="flex items-start gap-[10px] min-w-0">
                          <span
                            aria-hidden="true"
                            className="mt-[7px] size-[5px] rounded-full bg-[#800020]/70 shrink-0"
                          />
                          <div className="min-w-0">
                            <span className="font-['Plus_Jakarta_Sans:Regular'] text-[#1c1917] [word-break:break-word]">
                              {item.nama}
                            </span>
                            {(item.keterangan || item.spesifikasi) && (
                              <p className="font-['Plus_Jakarta_Sans:Regular'] text-[12px] text-[#6d655f] mt-[1px]">
                                {item.keterangan || item.spesifikasi}
                              </p>
                            )}
                          </div>
                        </div>

                        {item.jumlah !== null && (
                          <span className="bg-[#faf7f2] border border-[#e6dfd5] text-[#4a433d] px-[8px] py-[2px] rounded-[3px] font-['Plus_Jakarta_Sans:SemiBold'] text-[11px] whitespace-nowrap shrink-0">
                            {item.jumlah} unit
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {!loading && isi.length === 0 && (
            <p className="text-[13px] text-[#6d655f]">
              Rincian komponen mengikuti standar paket {nama}.
            </p>
          )}
        </section>
      )}

      {/* Ketentuan pembayaran */}
      <div
        className="[word-break:break-word] bg-[#efe9e0] grid grid-cols-1 md:grid-cols-2 gap-[32px] items-start p-[24px] lg:p-[32px] w-full"
        data-node-id="3:660"
        data-name="Ketentuan pembayaran"
      >
        <div className="flex flex-col gap-[10px] items-start">
          <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#800020] text-[11px] w-full">
            01 / DP 50%
          </p>
          <p className="font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[21px] w-full">
            Dibayar setelah pesanan divalidasi admin.
          </p>
          <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[13px] w-full">
            Estimasi DP layanan ini {formatRpWireframe(estimasiDp)}. Jangan
            transfer sebelum mendapat konfirmasi.
          </p>
        </div>
        <div className="flex flex-col gap-[10px] items-start">
          <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#800020] text-[11px] w-full">
            02 / PELUNASAN 50%
          </p>
          <p className="font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[21px] w-full">
            Dibayar setelah acara selesai.
          </p>
          <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[13px] w-full">
            Rincian tagihan dan bukti pembayaran dapat diakses melalui Cek
            pesanan.
          </p>
        </div>
      </div>

      <a
        href={WHATSAPP_ADMIN_URL}
        target="_blank"
        rel="noreferrer"
        className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#800020] text-[14px] w-full hover:underline"
      >
        Butuh sesuatu yang lebih personal? Konsultasikan kebutuhan Anda melalui
        WhatsApp →
      </a>
    </div>
  )
}
