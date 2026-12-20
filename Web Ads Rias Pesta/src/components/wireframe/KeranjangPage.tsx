import { hitungRingkasanKeranjang } from '../../lib/cart'
import type { CartItem } from '../../lib/types'
import {
  formatRpWireframe,
  resolveGambarUrl,
  type AppRoute,
} from '../../lib/wireframeData'

interface KeranjangPageProps {
  items: CartItem[]
  onNavigate: (route: AppRoute) => void
  onUpdateQty: (tipe: CartItem['tipe'], id: number, delta: number) => void
  onRemoveItem: (tipe: CartItem['tipe'], id: number) => void
}

export function KeranjangPage({
  items,
  onNavigate,
  onUpdateQty,
  onRemoveItem,
}: KeranjangPageProps) {
  if (items.length === 0) {
    return (
      <div
        className="flex flex-col gap-[32px] items-start min-h-[620px] pb-[64px] pt-[48px] px-6 lg:px-[64px] max-w-[1280px] mx-auto w-full"
        data-node-id="3:52"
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
          / KERANJANG
        </p>

        <h1 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[36px] lg:text-[44px] w-full">
          Ruang untuk pilihan istimewa.
        </h1>

        <div className="flex flex-col lg:flex-row gap-[32px] items-start w-full">
          <div className="bg-white flex flex-col gap-[24px] items-start p-[32px] lg:p-[48px] w-full lg:w-[728px] shrink-0">
            <h2 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal text-[#1c1917] text-[28px] lg:text-[36px] leading-[1.25] w-full">
              <span className="block">Belum ada pilihan</span>
              <span className="block">di keranjang Anda.</span>
            </h2>
            <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[14px] w-full">
              Temukan paket atau busana yang paling sesuai untuk perayaan Anda.
              Semua pilihan akan tersimpan di sini.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('katalog')}
              className="bg-[#800020] hover:bg-[#660019] transition-colors cursor-pointer flex items-center justify-center px-[22px] py-[14px] rounded-[4px] w-full"
              data-node-id="3:1142"
            >
              <span className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[13px] text-white whitespace-nowrap">
                Jelajahi katalog →
              </span>
            </button>
          </div>

          <div className="bg-[#efe9e0] flex flex-col gap-[20px] items-start p-[28px] w-full lg:w-[392px] shrink-0">
            <p className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[25px] w-full">
              Ringkasan pesanan
            </p>
            <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[13px] w-full">
              0 layanan dipilih
            </p>
            <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[12px] w-full">
              Total estimasi
            </p>
            <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#800020] text-[28px] w-full">
              Rp0
            </p>
            <button
              type="button"
              disabled
              className="bg-[#e4ded6] cursor-not-allowed flex items-center justify-center px-[22px] py-[14px] rounded-[4px] w-full"
            >
              <span className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#6d655f] text-[13px] whitespace-nowrap">
                Lanjutkan pemesanan
              </span>
            </button>
            <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[12px] w-full">
              Tambahkan layanan terlebih dahulu untuk melanjutkan pemesanan.
            </p>
          </div>
        </div>
      </div>
    )
  }

  const { totalEstimasi, estimasiDP, sisaPelunasan } =
    hitungRingkasanKeranjang(items)

  return (
    <div
      className="flex flex-col gap-[32px] items-start min-h-[620px] pb-[64px] pt-[48px] px-6 lg:px-[64px] max-w-[1280px] mx-auto w-full"
      data-node-id="3:16"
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
        / KERANJANG
      </p>

      <h1 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[36px] lg:text-[44px] w-full">
        Pilihan untuk hari istimewa Anda.
      </h1>

      <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[14px] w-full">
        Tinjau kembali layanan dan jumlah sebelum melengkapi data acara.
      </p>

      <div className="flex flex-col lg:flex-row gap-[32px] items-start w-full">
        {/* Daftar pilihan */}
        <div className="flex flex-col gap-[16px] items-start w-full lg:w-[728px] shrink-0">
          {items.map((item) => (
            <div
              key={`${item.tipe}-${item.id}`}
              className="bg-white flex flex-col sm:flex-row gap-[20px] items-start p-[24px] w-full"
              data-name={item.nama}
            >
              <div className="h-[132px] relative w-[120px] shrink-0">
                <img
                  alt={item.nama}
                  className="absolute inset-0 max-w-none object-cover size-full"
                  src={resolveGambarUrl(item.gambar_url, item.kategoriLabel)}
                />
              </div>
              <div className="[word-break:break-word] flex flex-col gap-[10px] items-start flex-1 min-w-0">
                <h2 className="font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[24px] w-full">
                  {item.nama}
                </h2>
                <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[12px] w-full">
                  {item.tipe === 'paket' ? 'Paket' : 'Produk'} ·{' '}
                  {item.kategoriLabel} · {formatRpWireframe(item.harga)}
                </p>
                <div className="flex items-center gap-[20px] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[14px]">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.tipe, item.id, -1)}
                    className="cursor-pointer px-1 hover:text-[#800020] select-none"
                    aria-label={`Kurangi jumlah ${item.nama}`}
                  >
                    −
                  </button>
                  <span>{item.jumlah}</span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.tipe, item.id, 1)}
                    className="cursor-pointer px-1 hover:text-[#800020] select-none"
                    aria-label={`Tambah jumlah ${item.nama}`}
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveItem(item.tipe, item.id)}
                  className="cursor-pointer font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#800020] text-[12px] hover:underline"
                >
                  Hapus
                </button>
              </div>
              <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#800020] text-[14px] sm:w-[168px] shrink-0">
                {formatRpWireframe(item.harga * item.jumlah)}
              </p>
            </div>
          ))}
        </div>

        {/* Ringkasan biaya */}
        <div className="bg-white flex flex-col gap-[18px] items-start p-[28px] w-full lg:w-[392px] shrink-0">
          <h2 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[26px] w-full">
            Ringkasan pesanan
          </h2>

          {items.map((item) => (
            <div
              key={`sum-${item.tipe}-${item.id}`}
              className="[word-break:break-word] flex gap-[8px] items-start leading-[1.5] text-[12px] w-full"
            >
              <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#6d655f] flex-1">
                {item.jumlah > 1 ? `${item.jumlah} × ${item.nama}` : item.nama}
              </p>
              <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#1c1917] w-[138px] shrink-0">
                {formatRpWireframe(item.harga * item.jumlah)}
              </p>
            </div>
          ))}

          <div className="[word-break:break-word] flex gap-[8px] items-start leading-[1.5] text-[12px] w-full">
            <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#6d655f] flex-1">
              Total estimasi
            </p>
            <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#800020] w-[138px] shrink-0">
              {formatRpWireframe(totalEstimasi)}
            </p>
          </div>

          <div className="[word-break:break-word] flex gap-[8px] items-start leading-[1.5] text-[12px] w-full">
            <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#6d655f] flex-1">
              Estimasi DP (50%)
            </p>
            <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#1c1917] w-[138px] shrink-0">
              {formatRpWireframe(estimasiDP)}
            </p>
          </div>

          <div className="[word-break:break-word] flex gap-[8px] items-start leading-[1.5] text-[12px] w-full">
            <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#6d655f] flex-1">
              Sisa pelunasan (50%)
            </p>
            <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#1c1917] w-[138px] shrink-0">
              {formatRpWireframe(sisaPelunasan)}
            </p>
          </div>

          <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[12px] w-full">
            DP dibayar setelah validasi admin. Sisa pelunasan dibayar setelah
            acara selesai.
          </p>

          <button
            type="button"
            onClick={() => onNavigate('data-acara')}
            className="bg-[#800020] hover:bg-[#660019] transition-colors cursor-pointer flex items-center justify-center px-[22px] py-[14px] rounded-[4px] w-full"
            data-node-id="3:709"
          >
            <span className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[13px] text-white whitespace-nowrap">
              Lanjutkan pemesanan →
            </span>
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onNavigate('katalog')}
        className="[word-break:break-word] cursor-pointer font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#800020] text-[13px] hover:underline"
        data-node-id="3:711"
      >
        ← Tambah paket atau produk dari katalog
      </button>
    </div>
  )
}
