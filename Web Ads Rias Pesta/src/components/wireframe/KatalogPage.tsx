import React from 'react'
import { apakahApiError, getKatalog } from '../../lib/api'
import type { KatalogResponse } from '../../lib/types'
import {
  formatRpWireframe,
  resolveGambarUrl,
  WHATSAPP_ADMIN_URL,
  type AppRoute,
  type SelectedCatalogItem,
} from '../../lib/wireframeData'

function FasilitasPreview({ fasilitas }: { fasilitas?: string | null }) {
  if (!fasilitas?.trim()) return null
  const items = fasilitas
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  if (items.length === 0) return null

  const preview = items.slice(0, 4)
  const sisa = items.length - preview.length

  return (
    <div className="flex flex-wrap gap-[6px] items-center w-full">
      {preview.map((item, idx) => (
        <span
          key={`${item}-${idx}`}
          className="bg-[#faf7f2] border border-[#e6dfd5] px-[8px] py-[3px] rounded-[3px] font-['Plus_Jakarta_Sans:Regular'] text-[11px] text-[#4a433d] leading-[1.4]"
        >
          {item}
        </span>
      ))}
      {sisa > 0 && (
        <span className="font-['Plus_Jakarta_Sans:SemiBold'] text-[11px] text-[#800020] px-[4px]">
          +{sisa} lainnya
        </span>
      )}
    </div>
  )
}

interface KatalogPageProps {
  empty?: boolean
  onNavigate: (route: AppRoute) => void
  onSelectItem: (item: SelectedCatalogItem) => void
}

export function KatalogPage({
  empty = false,
  onNavigate,
  onSelectItem,
}: KatalogPageProps) {
  const [selectedKategori, setSelectedKategori] = React.useState<string>('Semua')
  const [katalog, setKatalog] = React.useState<KatalogResponse | null>(null)
  const [loading, setLoading] = React.useState<boolean>(!empty)
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)

  const muatKatalog = React.useCallback(
    async (kategori: string) => {
      if (empty) return
      setLoading(true)
      setErrorMsg(null)
      try {
        const res = await getKatalog(kategori === 'Semua' ? undefined : kategori)
        setKatalog(res)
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
    [empty]
  )

  React.useEffect(() => {
    muatKatalog(selectedKategori)
  }, [muatKatalog, selectedKategori])

  const kategoriList = React.useMemo(() => {
    const base = katalog?.kategori || [
      'House Wedding',
      'Wedding Gedung',
      'Photo-Video',
      'Sewa Baju',
    ]
    return ['Semua', ...base]
  }, [katalog])

  const totalItems =
    (katalog?.paket.length || 0) + (katalog?.produk.length || 0)

  if (empty || (!loading && !errorMsg && katalog && totalItems === 0)) {
    return (
      <div
        className="flex flex-col gap-[32px] items-start min-h-[620px] pb-[64px] pt-[48px] px-6 lg:px-[64px] max-w-[1280px] mx-auto w-full"
        data-node-id="3:56"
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
          / KATALOG
        </p>
        <h1 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[36px] lg:text-[44px] w-full">
          Untuk setiap bentuk perayaan.
        </h1>

        {!empty && (
          <div className="flex flex-wrap gap-[8px] w-full">
            {kategoriList.map((kat) => {
              const aktif = selectedKategori === kat
              return (
                <button
                  key={kat}
                  type="button"
                  onClick={() => setSelectedKategori(kat)}
                  className={`cursor-pointer px-[16px] py-[8px] rounded-[4px] font-['Plus_Jakarta_Sans:SemiBold'] text-[12px] transition-colors ${
                    aktif
                      ? 'bg-[#800020] text-white'
                      : 'bg-white border border-[#ded6cb] text-[#1c1917] hover:bg-[#f3eee6]'
                  }`}
                >
                  {kat}
                </button>
              )
            })}
          </div>
        )}

        <div
          className="bg-white flex flex-col gap-[24px] items-start p-[32px] lg:p-[56px] w-full"
          data-node-id="3:1165"
          data-name="Pesan katalog kosong"
        >
          <h2 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[28px] lg:text-[36px] w-full">
            {selectedKategori !== 'Semua'
              ? `Belum ada layanan di kategori ${selectedKategori}.`
              : 'Katalog sedang dipersiapkan.'}
          </h2>
          <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[14px] max-w-[740px]">
            Belum ada layanan yang dapat ditampilkan. Silakan pilih kategori lain
            atau hubungi kami untuk mendiskusikan rencana acara Anda.
          </p>
          <div className="flex flex-wrap gap-[16px] items-start w-full">
            <button
              type="button"
              onClick={() => {
                setSelectedKategori('Semua')
                muatKatalog('Semua')
              }}
              className="bg-[#faf7f2] border border-[#ded6cb] border-solid hover:bg-[#f3eee6] transition-colors cursor-pointer flex items-center justify-center px-[22px] py-[14px] rounded-[4px]"
              data-node-id="3:1169"
            >
              <span className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[13px] whitespace-nowrap">
                Coba muat ulang
              </span>
            </button>
            <a
              href={WHATSAPP_ADMIN_URL}
              target="_blank"
              rel="noreferrer"
              className="bg-[#800020] hover:bg-[#660019] transition-colors flex items-center justify-center px-[22px] py-[14px] rounded-[4px]"
              data-node-id="3:1171"
            >
              <span className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[13px] text-white whitespace-nowrap">
                Konsultasi via WhatsApp →
              </span>
            </a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className="flex flex-col gap-[32px] items-start min-h-[620px] pb-[64px] pt-[48px] px-6 lg:px-[64px] max-w-[1280px] mx-auto w-full"
      data-node-id="3:8"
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
        / KATALOG
      </p>

      <h1 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[36px] lg:text-[44px] w-full">
        Untuk setiap bentuk perayaan.
      </h1>

      <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[14px] w-full">
        Pilihan rias, dekorasi, dokumentasi, dan busana yang dirangkai untuk
        momen Anda.
      </p>

      {/* Filter Kategori (GET /katalog?kategori=...) */}
      <div
        role="tablist"
        aria-label="Filter kategori katalog"
        className="flex flex-wrap gap-[10px] items-center w-full"
      >
        {kategoriList.map((kat) => {
          const aktif = selectedKategori === kat
          return (
            <button
              key={kat}
              type="button"
              role="tab"
              aria-selected={aktif}
              onClick={() => setSelectedKategori(kat)}
              className={`cursor-pointer px-[18px] py-[10px] rounded-[4px] font-['Plus_Jakarta_Sans:SemiBold'] text-[12px] transition-colors ${
                aktif
                  ? 'bg-[#800020] text-white'
                  : 'bg-white border border-[#ded6cb] text-[#1c1917] hover:bg-[#f3eee6]'
              }`}
            >
              {kat}
            </button>
          )
        })}
      </div>

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[24px] w-full">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="bg-white p-[24px] w-full">
              <div className="h-[240px] bg-[#efe9e0] animate-pulse w-full" />
              <div className="mt-4 h-6 w-2/3 bg-[#efe9e0] animate-pulse" />
              <div className="mt-3 h-4 w-full bg-[#efe9e0] animate-pulse" />
              <div className="mt-4 h-10 w-full bg-[#efe9e0] animate-pulse" />
            </div>
          ))}
        </div>
      )}

      {!loading && errorMsg && (
        <div className="bg-[#fceaea] flex flex-col gap-[12px] items-start p-[24px] text-[#c62828] w-full">
          <p className="font-['Plus_Jakarta_Sans:SemiBold'] text-[14px]">
            Tidak dapat memuat katalog
          </p>
          <p className="font-['Plus_Jakarta_Sans:Regular'] text-[13px]">
            {errorMsg}
          </p>
          <button
            type="button"
            onClick={() => muatKatalog(selectedKategori)}
            className="bg-white border border-[#c62828] cursor-pointer px-[18px] py-[10px] rounded-[4px] font-['Plus_Jakarta_Sans:SemiBold'] text-[12px] text-[#c62828]"
          >
            Coba muat ulang
          </button>
        </div>
      )}

      {!loading && !errorMsg && katalog && (
        <>
          <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[12px] w-full">
            {totalItems} layanan tersedia ditampilkan
            {selectedKategori !== 'Semua' ? ` pada kategori ${selectedKategori}` : ''}.
          </p>

          {/* Daftar Paket */}
          {katalog.paket.length > 0 && (
            <div className="flex flex-col gap-[20px] w-full">
              <h2 className="font-['Playfair_Display:Regular'] font-normal text-[#1c1917] text-[26px]">
                Paket Pernikahan &amp; Dokumentasi
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-[24px] items-start w-full">
                {katalog.paket.map((paket) => (
                  <article
                    key={`paket-${paket.id}`}
                    className={`bg-white flex flex-col items-start overflow-clip w-full ${
                      paket.tersedia ? '' : 'opacity-80'
                    }`}
                    data-name={paket.nama}
                  >
                    <div className="h-[260px] lg:h-[290px] relative w-full overflow-hidden">
                      <img
                        alt={paket.nama}
                        className={`absolute inset-0 max-w-none object-cover size-full ${
                          paket.tersedia ? '' : 'grayscale-[40%]'
                        }`}
                        src={resolveGambarUrl(paket.gambar_url, paket.kategori)}
                      />
                    </div>
                    <div className="flex flex-col gap-[14px] items-start p-[24px] w-full">
                      <div className="flex flex-wrap gap-[8px] items-start w-full">
                        <div
                          className={`flex items-start px-[12px] py-[6px] rounded-[3px] shrink-0 ${
                            paket.tersedia ? 'bg-[#f1e4e7]' : 'bg-[#eeeae4]'
                          }`}
                        >
                          <span
                            className={`[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[11px] whitespace-nowrap ${
                              paket.tersedia ? 'text-[#800020]' : 'text-[#6d655f]'
                            }`}
                          >
                            {paket.tersedia ? paket.kategori : 'Tidak Tersedia'}
                          </span>
                        </div>
                        {typeof paket.kursi === 'number' && paket.kursi > 0 && (
                          <div className="bg-[#efe9e0] flex items-start px-[12px] py-[6px] rounded-[3px] shrink-0">
                            <span className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[11px] text-[#1c1917] whitespace-nowrap">
                              {paket.kursi} kursi
                            </span>
                          </div>
                        )}
                      </div>

                      <h3 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[28px] w-full">
                        {paket.nama}
                      </h3>

                      <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[13px] w-full">
                        {paket.deskripsi}
                      </p>

                      <FasilitasPreview fasilitas={paket.fasilitas} />

                      {paket.layanan?.trim() && (
                        <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#1c1917] text-[12px] w-full">
                          <span className="font-semibold">Layanan:</span>{' '}
                          {paket.layanan}
                        </p>
                      )}

                      <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#800020] text-[19px] w-full">
                        {formatRpWireframe(paket.harga)}
                      </p>

                      {paket.tersedia ? (
                        <button
                          type="button"
                          onClick={() =>
                            onSelectItem({ tipe: 'paket', paket })
                          }
                          className="bg-[#faf7f2] border border-[#ded6cb] border-solid hover:bg-[#f3eee6] transition-colors cursor-pointer flex items-center justify-center px-[22px] py-[14px] rounded-[4px] w-full"
                        >
                          <span className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[13px] whitespace-nowrap">
                            Lihat detail →
                          </span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="bg-[#e4ded6] cursor-not-allowed flex items-center justify-center px-[22px] py-[14px] rounded-[4px] w-full"
                        >
                          <span className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#736b63] text-[13px] whitespace-nowrap">
                            Tidak Tersedia
                          </span>
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Daftar Produk / Layanan Satuan */}
          {katalog.produk.length > 0 && (
            <div className="flex flex-col gap-[20px] w-full">
              <h2 className="font-['Playfair_Display:Regular'] font-normal text-[#1c1917] text-[26px]">
                Layanan Satuan &amp; Sewa Busana
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-[24px] items-start w-full">
                {katalog.produk.map((produk) => (
                  <article
                    key={`produk-${produk.id}`}
                    className={`bg-white flex flex-col items-start overflow-clip w-full ${
                      produk.tersedia ? '' : 'opacity-80'
                    }`}
                    data-name={produk.nama}
                  >
                    <div className="h-[240px] relative w-full overflow-hidden">
                      <img
                        alt={produk.nama}
                        className={`absolute inset-0 max-w-none object-cover size-full ${
                          produk.tersedia ? '' : 'grayscale-[40%]'
                        }`}
                        src={resolveGambarUrl(
                          produk.gambar_url,
                          produk.kategori
                        )}
                      />
                    </div>
                    <div className="flex flex-col gap-[14px] items-start p-[24px] w-full">
                      <div className="flex items-start w-full">
                        <div
                          className={`flex items-start px-[12px] py-[6px] rounded-[3px] shrink-0 ${
                            produk.tersedia ? 'bg-[#f1e4e7]' : 'bg-[#eeeae4]'
                          }`}
                        >
                          <span
                            className={`[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[11px] whitespace-nowrap ${
                              produk.tersedia
                                ? 'text-[#800020]'
                                : 'text-[#6d655f]'
                            }`}
                          >
                            {produk.tersedia
                              ? produk.kategori
                              : 'Tidak Tersedia'}
                          </span>
                        </div>
                      </div>

                      <h3 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[26px] w-full">
                        {produk.nama}
                      </h3>

                      <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[13px] w-full">
                        {produk.deskripsi}
                      </p>

                      <FasilitasPreview fasilitas={produk.fasilitas} />

                      {produk.layanan?.trim() && (
                        <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#1c1917] text-[12px] w-full">
                          <span className="font-semibold">Layanan:</span>{' '}
                          {produk.layanan}
                        </p>
                      )}

                      <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#800020] text-[19px] w-full">
                        {formatRpWireframe(produk.harga)}
                      </p>

                      {produk.tersedia ? (
                        <button
                          type="button"
                          onClick={() =>
                            onSelectItem({ tipe: 'produk', produk })
                          }
                          className="bg-[#faf7f2] border border-[#ded6cb] border-solid hover:bg-[#f3eee6] transition-colors cursor-pointer flex items-center justify-center px-[22px] py-[14px] rounded-[4px] w-full"
                        >
                          <span className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[13px] whitespace-nowrap">
                            Lihat detail →
                          </span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="bg-[#e4ded6] cursor-not-allowed flex items-center justify-center px-[22px] py-[14px] rounded-[4px] w-full"
                        >
                          <span className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#736b63] text-[13px] whitespace-nowrap">
                            Tidak Tersedia
                          </span>
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <div
        className="[word-break:break-word] bg-[#efe9e0] flex flex-col gap-[8px] items-start leading-[1.5] p-[24px] w-full"
        data-node-id="3:633"
        data-name="Penjelasan harga"
      >
        <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#1c1917] text-[14px] w-full">
          Harga tertera per paket dan per layanan satuan.
        </p>
        <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#6d655f] text-[13px] w-full">
          Baca fasilitas, layanan, dan isi paket sebelum menambahkan ke
          keranjang. Anda dapat memilih lebih dari satu paket maupun produk, dan
          ketersediaan tanggal akan dikonfirmasi oleh admin.
        </p>
      </div>
    </div>
  )
}
