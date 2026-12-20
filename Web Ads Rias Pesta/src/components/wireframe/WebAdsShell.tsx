import React from 'react'
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'motion/react'
import { CONFIG } from '../../lib/config'
import { PageTransition } from '../../motion/PageTransition'
import { ScrollProgress } from '../../motion/ScrollProgress'
import { useAutoMotion } from '../../motion/useAutoMotion'
import { WHATSAPP_ADMIN_URL, type AppRoute } from '../../lib/wireframeData'

interface WebAdsShellProps {
  route: AppRoute
  cartCount: number
  onNavigate: (route: AppRoute) => void
  children: React.ReactNode
}

/** Header: sembunyi saat scroll turun, muncul lagi saat scroll naik. */
function useHeaderState() {
  const { scrollY } = useScroll()
  const [hidden, setHidden] = React.useState(false)
  const [scrolled, setScrolled] = React.useState(false)

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const prev = scrollY.getPrevious() ?? 0
    setScrolled(latest > 12)
    if (latest > 180 && latest > prev + 2) setHidden(true)
    else if (latest < prev - 2 || latest <= 180) setHidden(false)
  })

  return { hidden, scrolled }
}

function NavLink({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative cursor-pointer leading-[1.5] transition-colors ${
        active ? 'text-[#800020]' : 'text-[#1c1917] hover:text-[#800020]'
      }`}
    >
      {children}
      {active ? (
        <motion.span
          layoutId="nav-underline"
          className="absolute -bottom-[2px] left-0 right-0 h-px bg-[#800020]"
          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
        />
      ) : (
        <span className="absolute -bottom-[2px] left-0 right-0 h-px origin-left scale-x-0 bg-[#800020]/60 transition-transform duration-500 ease-out group-hover:scale-x-100" />
      )}
    </button>
  )
}

function CartCount({ n }: { n: number }) {
  return (
    <motion.span
      key={n}
      className="inline-block"
      initial={{ y: -8, opacity: 0, scale: 1.25 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 520, damping: 22 }}
    >
      {n}
    </motion.span>
  )
}

export function WebAdsShell({
  route,
  cartCount,
  onNavigate,
  children,
}: WebAdsShellProps) {
  const isBeranda = route === 'beranda'
  const isKatalog = route === 'katalog' || route === 'katalog-kosong'
  const isGaleri = route === 'galeri'
  const reduced = !!useReducedMotion()
  const { hidden, scrolled } = useHeaderState()
  const footerRef = React.useRef<HTMLElement>(null)
  useAutoMotion(footerRef, { parallaxMinHeight: Infinity })

  return (
    <div className="bg-[#faf7f2] flex flex-col min-h-screen w-full text-[#1c1917]">
      {/* Navigation */}
      <ScrollProgress />
      <motion.header
        className="sticky top-0 z-[90] bg-[#faf7f2] border-[#ded6cb] border-b border-solid px-5 sm:px-6 lg:px-[64px] py-[18px] lg:py-[22px] w-full no-print"
        data-name="Navigation"
        animate={{
          y: hidden && !reduced ? '-101%' : '0%',
          backgroundColor: scrolled
            ? 'rgba(250,247,242,0.88)'
            : 'rgba(250,247,242,1)',
          backdropFilter: scrolled ? 'blur(14px)' : 'blur(0px)',
          boxShadow: scrolled
            ? '0 10px 30px -22px rgba(28,25,23,0.45)'
            : '0 0 0 0 rgba(28,25,23,0)',
        }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <div
          className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-[14px] lg:gap-4 max-w-[1152px] mx-auto w-full"
          data-name="Navigasi utama"
        >
          <div className="flex items-center justify-between w-full lg:w-auto lg:contents">
            <button
              type="button"
              onClick={() => onNavigate('beranda')}
              className="[word-break:break-word] cursor-pointer flex flex-col items-start text-left lg:w-[228px] shrink-0"
              data-name="Identitas Rias Pesta"
            >
              <span className="font-['Playfair_Display:Regular'] font-normal leading-[1.25] text-[#800020] text-[26px] lg:text-[29px] w-full">
                Rias Pesta
              </span>
              <span className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#6d655f] text-[9px] w-full">
                WEDDING &amp; CELEBRATION
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('keranjang')}
              className="lg:hidden [word-break:break-word] cursor-pointer font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#800020] text-[13px] text-left whitespace-nowrap hover:opacity-80 transition-opacity"
            >
              Keranjang (<CartCount n={cartCount} />)
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 w-full lg:w-auto lg:contents">
            <nav
              className="[word-break:break-word] flex font-['Plus_Jakarta_Sans:Regular'] font-normal gap-[20px] sm:gap-[27px] items-center text-[13px] whitespace-nowrap"
              data-name="Menu"
              aria-label="Navigasi utama"
            >
              <NavLink active={isBeranda} onClick={() => onNavigate('beranda')}>
                Beranda
              </NavLink>
              <NavLink active={isKatalog} onClick={() => onNavigate('katalog')}>
                Katalog
              </NavLink>
              <NavLink active={isGaleri} onClick={() => onNavigate('galeri')}>
                Galeri
              </NavLink>
            </nav>

            <button
              type="button"
              onClick={() => onNavigate('cek-pesanan')}
              className="bg-[#faf7f2] border border-[#ded6cb] border-solid cursor-pointer flex items-center justify-center px-[16px] lg:px-[22px] py-[10px] lg:py-[14px] rounded-[4px] shrink-0 hover:bg-[#f3eee6] transition-colors"
              data-name="Cek pesanan"
            >
              <span className="[word-break:break-word] font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#1c1917] text-[13px] text-left whitespace-nowrap">
                Cek pesanan
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('keranjang')}
              className="hidden lg:block [word-break:break-word] cursor-pointer font-['Plus_Jakarta_Sans:SemiBold'] font-semibold leading-[1.5] text-[#800020] text-[13px] text-left whitespace-nowrap hover:opacity-80 transition-opacity"
            >
              Keranjang (<CartCount n={cartCount} />)
            </button>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="flex-1 w-full">
        <PageTransition route={route}>{children}</PageTransition>
      </main>

      {/* Footer */}
      <footer
        ref={footerRef}
        className="[word-break:break-word] bg-[#1c1917] px-6 lg:px-[64px] pb-[24px] pt-[40px] w-full no-print"
        data-name="Footer"
      >
        <div className="flex flex-col gap-[28px] items-start max-w-[1152px] mx-auto w-full">
          <div
            className="flex flex-col md:flex-row gap-[48px] items-start w-full"
            data-name="Informasi footer"
          >
            <div
              className="flex flex-col font-normal gap-[10px] items-start w-full md:w-[535px] shrink-0"
              data-name="Tentang Rias Pesta"
            >
              <p className="font-['Playfair_Display:Regular'] leading-[1.25] text-[#faf7f2] text-[30px] w-full">
                Rias Pesta
              </p>
              <div className="font-['Plus_Jakarta_Sans:Regular'] text-[#d8d0c7] text-[13px] w-full leading-[1.5]">
                <p className="mb-0">Merangkai cerita, merayakan cinta.</p>
                <p>Rias, dekorasi, dan kebutuhan hari istimewa Anda.</p>
              </div>
            </div>

            <div
              className="flex flex-col gap-[8px] items-start leading-[1.5] w-full md:w-[250px] shrink-0"
              data-name="Layanan pelanggan"
            >
              <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#d8d0c7] text-[10px] w-full">
                ADA YANG BISA KAMI BANTU?
              </p>
              <a
                href={WHATSAPP_ADMIN_URL}
                target="_blank"
                rel="noreferrer"
                className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#faf7f2] text-[13px] w-full hover:underline"
              >
                Konsultasi melalui WhatsApp →
              </a>
              <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#d8d0c7] text-[12px] w-full">
                Senin–Sabtu · 09.00–17.00
              </p>
            </div>

            <div
              className="flex flex-col gap-[8px] items-start leading-[1.5] w-full md:w-[250px] shrink-0"
              data-name="Akses pengelola"
            >
              <p className="font-['Plus_Jakarta_Sans:SemiBold'] font-semibold text-[#d8d0c7] text-[10px] w-full">
                UNTUK PENGELOLA
              </p>
              <a
                href={CONFIG.ADMIN_LOGIN_URL}
                target="_blank"
                rel="noreferrer"
                className="font-['Plus_Jakarta_Sans:Regular'] font-normal text-[#faf7f2] text-[13px] text-left w-full hover:underline"
              >
                Inventory Website ↗
              </a>
            </div>
          </div>

          <p className="font-['Plus_Jakarta_Sans:Regular'] font-normal leading-[1.5] text-[#d8d0c7] text-[11px] w-full">
            © 2026 Rias Pesta. Semua momen berhak dirayakan dengan indah.
          </p>
        </div>
      </footer>
    </div>
  )
}
