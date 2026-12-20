import { ASSETS, type AppRoute } from '../../lib/wireframeData'

interface GaleriPageProps {
  onNavigate: (route: AppRoute) => void
}

export function GaleriPage({ onNavigate }: GaleriPageProps) {
  return (
    <div
      className="flex flex-col gap-[32px] items-start min-h-[620px] pb-[64px] pt-[48px] px-6 lg:px-[64px] max-w-[1280px] mx-auto w-full"
      data-node-id="3:44"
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
        / GALERI
      </p>

      <h1 className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[36px] lg:text-[44px] w-full">
        Setiap momen punya ceritanya.
      </h1>

      <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[14px] w-full">
        Rangkaian rias, busana, dan ruang yang menjadi bagian dari hari
        istimewa.
      </p>

      {/* Sorotan gallery */}
      <div
        className="flex flex-col lg:flex-row gap-[24px] items-start w-full"
        data-node-id="3:1085"
        data-name="Sorotan gallery"
      >
        <div className="flex flex-col gap-[12px] items-start w-full lg:w-[744px] shrink-0">
          <div className="h-[340px] sm:h-[460px] lg:h-[600px] relative w-full">
            <img
              alt="Kehangatan yang terasa begitu dekat"
              className="absolute inset-0 max-w-none object-cover size-full"
              src={ASSETS.houseWedding}
            />
          </div>
          <p className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[27px] w-full">
            Kehangatan yang terasa begitu dekat.
          </p>
          <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[10px] w-full">
            HOUSE WEDDING · INTIMATE CEREMONY
          </p>
        </div>

        <div className="flex flex-col gap-[12px] items-start w-full lg:w-[384px] shrink-0">
          <div className="h-[380px] sm:h-[460px] lg:h-[600px] relative w-full">
            <img
              alt="Keanggunan dalam detail"
              className="absolute inset-0 max-w-none object-cover size-full"
              src={ASSETS.kebayaIvory}
            />
          </div>
          <p className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[24px] w-full">
            Keanggunan dalam detail.
          </p>
          <p className="[word-break:break-word] font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#6d655f] text-[10px] w-full">
            RIAS &amp; BUSANA
          </p>
        </div>
      </div>

      {/* Cerita perayaan lain */}
      <div
        className="grid grid-cols-1 md:grid-cols-2 gap-[24px] items-start w-full"
        data-node-id="3:1094"
        data-name="Cerita perayaan lain"
      >
        <div className="flex flex-col gap-[12px] items-start w-full">
          <div className="h-[280px] lg:h-[380px] relative w-full">
            <img
              alt="Dirayakan bersama orang tersayang"
              className="absolute inset-0 max-w-none object-cover size-full"
              src={ASSETS.weddingGedung}
            />
          </div>
          <p className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[24px] w-full">
            Dirayakan bersama orang tersayang.
          </p>
        </div>
        <div className="flex flex-col gap-[12px] items-start w-full">
          <div className="h-[280px] lg:h-[380px] relative w-full">
            <img
              alt="Senyum yang ingin selalu diingat"
              className="absolute inset-0 max-w-none object-cover size-full"
              src={ASSETS.pasanganPengantin}
            />
          </div>
          <p className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[24px] w-full">
            Senyum yang ingin selalu diingat.
          </p>
        </div>
      </div>

      {/* Ajakan dari gallery */}
      <div
        className="bg-[#efe9e0] flex flex-col sm:flex-row gap-[24px] lg:gap-[32px] items-start sm:items-center justify-between p-[24px] lg:p-[32px] w-full"
        data-node-id="3:1101"
        data-name="Ajakan dari gallery"
      >
        <p className="[word-break:break-word] font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#1c1917] text-[26px] lg:text-[32px] lg:w-[800px]">
          Bagaimana Anda ingin merayakannya?
        </p>
        <button
          type="button"
          onClick={() => onNavigate('katalog')}
          className="bg-[#800020] hover:bg-[#660019] transition-colors cursor-pointer flex items-center justify-center px-[22px] py-[14px] rounded-[4px] shrink-0"
          data-node-id="3:1103"
          data-name="Temukan paket →"
        >
          <span className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[13px] text-left text-white whitespace-nowrap">
            Temukan paket →
          </span>
        </button>
      </div>
    </div>
  )
}
