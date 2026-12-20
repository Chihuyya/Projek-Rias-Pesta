import type { KatalogResponse } from '../../lib/types'
import { CountUpRp } from '../../motion/CountUp'
import {
  ASSETS,
  resolveGambarUrl,
  type AppRoute,
  type SelectedCatalogItem,
} from '../../lib/wireframeData'

interface BerandaPageProps {
  katalog: KatalogResponse | null
  onNavigate: (route: AppRoute) => void
  onSelectItem: (item: SelectedCatalogItem) => void
}

export function BerandaPage({
  katalog,
  onNavigate,
  onSelectItem,
}: BerandaPageProps) {
  const featuredCards: Array<{
    key: string
    judul: string
    deskripsi: string
    harga: number
    gambar: string
    item: SelectedCatalogItem | null
  }> = (() => {
    if (!katalog) {
      return [
        {
          key: 'fallback-hw',
          judul: 'House Wedding',
          deskripsi: 'Intim dan hangat, di rumah sendiri.',
          harga: 8000000,
          gambar: ASSETS.houseWedding,
          item: null,
        },
        {
          key: 'fallback-wg',
          judul: 'Wedding Gedung',
          deskripsi: 'Perayaan megah dengan detail menawan.',
          harga: 26000000,
          gambar: ASSETS.weddingGedung,
          item: null,
        },
        {
          key: 'fallback-sb',
          judul: 'Sewa Baju',
          deskripsi: 'Busana istimewa untuk setiap cerita.',
          harga: 150000,
          gambar: ASSETS.kebayaIvory,
          item: null,
        },
      ]
    }

    const cards: Array<{
      key: string
      judul: string
      deskripsi: string
      harga: number
      gambar: string
      item: SelectedCatalogItem
    }> = []

    const paketAktif = katalog.paket.filter((p) => p.tersedia).slice(0, 2)
    for (const p of paketAktif) {
      cards.push({
        key: `paket-${p.id}`,
        judul: p.nama,
        deskripsi: p.deskripsi,
        harga: p.harga,
        gambar: resolveGambarUrl(p.gambar_url, p.kategori),
        item: { tipe: 'paket', paket: p },
      })
    }

    const produkAktif = katalog.produk.find((pr) => pr.tersedia)
    if (produkAktif) {
      cards.push({
        key: `produk-${produkAktif.id}`,
        judul: produkAktif.nama,
        deskripsi: produkAktif.deskripsi,
        harga: produkAktif.harga,
        gambar: resolveGambarUrl(produkAktif.gambar_url, produkAktif.kategori),
        item: { tipe: 'produk', produk: produkAktif },
      })
    }

    return cards
  })()

  return (
    <div
      className="flex flex-col gap-[64px] items-start min-h-[620px] pb-[64px] pt-[32px] px-6 lg:px-[64px] max-w-[1280px] mx-auto w-full"
      data-node-id="3:4"
      data-name="Main"
    >
      {/* Hero */}
      <section
        className="flex flex-col lg:flex-row gap-[48px] items-center w-full"
        data-node-id="3:482"
        data-name="Hero"
      >
        <div
          className="flex flex-col gap-[20px] items-start w-full lg:w-[500px] shrink-0"
          data-node-id="3:483"
          data-name="Cerita utama"
        >
          <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#800020] text-[11px] w-full">
            ATELIER NUANCE · RIAS PESTA
          </p>
          <h1 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal text-[#1c1917] text-[40px] lg:text-[54px] w-full leading-[1.25]">
            <span className="block">Hari istimewa,</span>
            <span className="block">seindah cerita Anda.</span>
          </h1>
          <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[15px] w-full">
            Dari sentuhan rias hingga ruang yang penuh makna. Kami hadir untuk
            merangkai perayaan yang terasa begitu Anda.
          </p>
          <div
            className="flex flex-wrap gap-[12px] items-start w-full"
            data-node-id="3:487"
            data-name="Aksi hero"
          >
            <button
              type="button"
              onClick={() => onNavigate('katalog')}
              className="bg-[#800020] hover:bg-[#660019] transition-colors cursor-pointer flex items-center justify-center px-[22px] py-[14px] rounded-[4px] shrink-0"
              data-node-id="3:488"
              data-name="Temukan paket Anda →"
            >
              <span className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[13px] text-left text-white whitespace-nowrap">
                Temukan paket Anda →
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('galeri')}
              className="bg-[#faf7f2] border border-[#ded6cb] border-solid hover:bg-[#f3eee6] transition-colors cursor-pointer flex items-center justify-center px-[22px] py-[14px] rounded-[4px] shrink-0"
              data-node-id="3:490"
              data-name="Lihat gallery"
            >
              <span className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[13px] text-left whitespace-nowrap">
                Lihat galeri
              </span>
            </button>
          </div>
          <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[11px] w-full">
            Dikurasi dengan hati. Direncanakan bersama.
          </p>
        </div>

        <div
          className="h-[340px] sm:h-[440px] lg:h-[530px] relative w-full lg:w-[604px] shrink-0"
          data-node-id="3:493"
          data-name="Wedding editorial · hero"
        >
          <img
            alt="Prosesi akad pernikahan Rias Pesta"
            className="absolute inset-0 max-w-none object-cover size-full"
            src={ASSETS.houseWedding}
          />
        </div>
      </section>

      {/* Janji layanan */}
      <section
        className="[word-break:break-word] grid grid-cols-1 md:grid-cols-3 gap-[40px] items-start w-full"
        data-node-id="3:494"
        data-name="Janji layanan"
      >
        <div className="flex flex-col gap-[8px] items-start" data-name="01 / PERSONAL">
          <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#800020] text-[10px] w-full">
            01 / PERSONAL
          </p>
          <p className="font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[16px] w-full">
            Perayaan yang mencerminkan Anda
          </p>
        </div>
        <div className="flex flex-col gap-[8px] items-start" data-name="02 / TERKURASI">
          <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#800020] text-[10px] w-full">
            02 / TERKURASI
          </p>
          <p className="font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[16px] w-full">
            Rias, dekorasi &amp; detail yang selaras
          </p>
        </div>
        <div className="flex flex-col gap-[8px] items-start" data-name="03 / TRANSPARAN">
          <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#800020] text-[10px] w-full">
            03 / TRANSPARAN
          </p>
          <p className="font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[16px] w-full">
            Rincian paket dan biaya yang jelas
          </p>
        </div>
      </section>

      {/* Pilihan layanan */}
      <section
        className="flex flex-col gap-[24px] items-start w-full"
        data-node-id="3:504"
        data-name="Pilihan layanan"
      >
        <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#800020] text-[11px] w-full">
          PILIHAN UNTUK MOMEN ANDA
        </p>
        <div
          className="[word-break:break-word] flex flex-col sm:flex-row font-normal gap-[16px] sm:gap-[32px] items-start sm:items-baseline justify-between w-full"
          data-node-id="3:506"
          data-name="Judul pilihan"
        >
          <h2 className="font-['Playfair_Display:Regular'] leading-[1.25] text-[#1c1917] text-[32px] lg:text-[38px] lg:w-[850px]">
            Satu hari, banyak kenangan.
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('katalog')}
            className="cursor-pointer font-['Plus_Jakarta_Sans:Regular'] leading-[1.5] text-[#800020] text-[13px] whitespace-nowrap hover:underline"
            data-node-id="3:508"
          >
            Lihat semua paket →
          </button>
        </div>

        <div
          className="grid grid-cols-1 md:grid-cols-3 gap-[24px] items-start w-full"
          data-node-id="3:509"
          data-name="Paket pilihan"
        >
          {featuredCards.map((card) => (
            <article
              key={card.key}
              onClick={() => {
                if (card.item) {
                  onSelectItem(card.item)
                } else {
                  onNavigate('katalog')
                }
              }}
              className="bg-white cursor-pointer flex flex-col items-start overflow-clip w-full group"
              data-name={card.judul}
            >
              <div className="h-[260px] relative w-full overflow-hidden">
                <img
                  alt={card.judul}
                  className="absolute inset-0 max-w-none object-cover size-full group-hover:scale-[1.02] transition-transform duration-300"
                  src={card.gambar}
                />
              </div>
              <div className="[word-break:break-word] flex flex-col gap-[12px] items-start p-[24px] text-left w-full">
                <h3 className="font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[24px] w-full">
                  {card.judul}
                </h3>
                <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[13px] line-clamp-2 w-full">
                  {card.deskripsi}
                </p>
                <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#800020] text-[16px] w-full">
                  <CountUpRp value={card.harga} />
                </p>
                <span className="font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#800020] text-[13px] w-full group-hover:underline">
                  Lihat detail →
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Pendekatan kami */}
      <section
        className="bg-[#efe9e0] flex flex-col lg:flex-row gap-[32px] lg:gap-[48px] items-start p-[24px] lg:p-[32px] w-full"
        data-node-id="3:531"
        data-name="Pendekatan kami"
      >
        <div className="h-[320px] lg:h-[390px] relative w-full lg:w-[400px] shrink-0">
          <img
            alt="Pasangan pengantin Rias Pesta"
            className="absolute inset-0 max-w-none object-cover size-full"
            src={ASSETS.pasanganPengantin}
          />
        </div>
        <div className="[word-break:break-word] flex flex-col gap-[20px] items-start w-full lg:w-[640px]">
          <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#800020] text-[10px] w-full">
            LEBIH DARI SEKADAR PERAYAAN
          </p>
          <h2 className="font-['Playfair_Display:Regular'] font-normal text-[#1c1917] text-[30px] lg:text-[37px] leading-[1.25] w-full">
            <span className="block">Anda menikmati momennya.</span>
            <span className="block">Kami merawat detailnya.</span>
          </h2>
          <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[14px] w-full">
            Setiap pasangan membawa cerita yang berbeda. Kami mendengarkan,
            mengkurasi, dan menyatukan rias, busana, serta dekorasi menjadi satu
            pengalaman yang utuh.
          </p>
          <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#800020] text-[12px] w-full whitespace-pre-wrap">
            {'Sentuhan personal  /  Detail terkurasi  /  Tim yang peduli'}
          </p>
        </div>
      </section>

      {/* Cara pemesanan */}
      <section
        className="[word-break:break-word] flex flex-col gap-[24px] items-start w-full"
        data-node-id="3:538"
        data-name="Cara pemesanan"
      >
        <h2 className="font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[30px] lg:text-[36px] w-full">
          Langkah kecil menuju hari besar.
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[24px] items-start w-full">
          <div className="flex flex-col gap-[10px] items-start">
            <p className="font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#800020] text-[25px]">
              01
            </p>
            <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[16px]">
              Pilih layanan
            </p>
            <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[13px]">
              Jelajahi katalog dan baca detail paket.
            </p>
          </div>
          <div className="flex flex-col gap-[10px] items-start">
            <p className="font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#800020] text-[25px]">
              02
            </p>
            <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[16px]">
              Ceritakan acara
            </p>
            <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[13px]">
              Isi kebutuhan, lokasi, dan rencana tanggal.
            </p>
          </div>
          <div className="flex flex-col gap-[10px] items-start">
            <p className="font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#800020] text-[25px]">
              03
            </p>
            <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[16px]">
              Tunggu konfirmasi
            </p>
            <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[13px]">
              Admin memvalidasi pesanan dan tanggal.
            </p>
          </div>
          <div className="flex flex-col gap-[10px] items-start">
            <p className="font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#800020] text-[25px]">
              04
            </p>
            <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[16px]">
              Bayar dengan tenang
            </p>
            <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[13px]">
              DP 50% setelah validasi. Pelunasan setelah acara.
            </p>
          </div>
        </div>
      </section>

      {/* Cuplikan galeri */}
      <section
        className="flex flex-col gap-[24px] items-start w-full"
        data-node-id="3:557"
        data-name="Cuplikan galeri"
      >
        <h2 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[30px] lg:text-[36px] w-full">
          Momen yang telah kami rangkai.
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[16px] items-start w-full">
          <div className="h-[260px] lg:h-[320px] relative w-full">
            <img
              alt="Resepsi taman"
              className="absolute inset-0 max-w-none object-cover size-full"
              src={ASSETS.weddingGedung}
            />
          </div>
          <div className="h-[260px] lg:h-[320px] relative w-full">
            <img
              alt="Momen pasangan"
              className="absolute inset-0 max-w-none object-cover size-full"
              src={ASSETS.pasanganPengantin}
            />
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('galeri')}
          className="[word-break:break-word] cursor-pointer font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#800020] text-[13px] hover:underline"
          data-node-id="3:562"
        >
          Jelajahi seluruh galeri →
        </button>
      </section>

      {/* Ajakan memilih paket */}
      <section
        className="flex flex-col sm:flex-row gap-[24px] lg:gap-[32px] items-start sm:items-center justify-between w-full"
        data-node-id="3:568"
        data-name="Ajakan memilih paket"
      >
        <h2 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[30px] lg:text-[36px] lg:w-[840px]">
          Mari mulai cerita indah Anda.
        </h2>
        <button
          type="button"
          onClick={() => onNavigate('katalog')}
          className="bg-[#800020] hover:bg-[#660019] transition-colors cursor-pointer flex items-center justify-center px-[22px] py-[14px] rounded-[4px] shrink-0"
          data-node-id="3:570"
          data-name="Jelajahi katalog →"
        >
          <span className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[13px] text-left text-white whitespace-nowrap">
            Jelajahi katalog →
          </span>
        </button>
      </section>
    </div>
  )
}
