import React from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { MotionConfig, motion } from 'motion/react'
import {
  gsap,
  ScrollTrigger,
  motionState,
  prefersReducedMotion,
} from './motionState'

interface MotionLayerValue {
  lenis: Lenis | null
  scrollToTop: (immediate?: boolean) => void
}

const MotionLayerContext = React.createContext<MotionLayerValue>({
  lenis: null,
  scrollToTop: (immediate) =>
    window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' }),
})

export const useMotionLayer = () => React.useContext(MotionLayerContext)

const INTRO_KEY = 'rias-pesta-intro-seen'
const EASE_IN_OUT = [0.76, 0, 0.24, 1] as const

function shouldShowIntro(): boolean {
  if (prefersReducedMotion()) return false
  try {
    return !window.sessionStorage.getItem(INTRO_KEY)
  } catch {
    return true
  }
}

/** Selector tombol CTA utama (yang punya padding px-[22px]) untuk efek magnetic. */
const MAGNETIC_SELECTOR =
  'button[class*="px-[22px]"], a[class*="px-[22px]"]'

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = React.useState<Lenis | null>(null)
  const lenisRef = React.useRef<Lenis | null>(null)
  const [showIntro, setShowIntro] = React.useState<boolean>(() => {
    const show = shouldShowIntro()
    if (show) motionState.introUntil = performance.now() + 1350
    return show
  })

  // ── Lenis + GSAP ScrollTrigger ────────────────────────────────────────────
  React.useEffect(() => {
    if (prefersReducedMotion()) return

    const instance = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 1,
      autoRaf: false,
    })
    lenisRef.current = instance
    setLenis(instance)

    const onScroll = () => ScrollTrigger.update()
    instance.on('scroll', onScroll)

    const tick = (time: number) => instance.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    if (showIntro) instance.stop()

    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)

    return () => {
      window.removeEventListener('load', onLoad)
      gsap.ticker.remove(tick)
      instance.off('scroll', onScroll)
      instance.destroy()
      lenisRef.current = null
      setLenis(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const finishIntro = React.useCallback(() => {
    try {
      window.sessionStorage.setItem(INTRO_KEY, '1')
    } catch {
      /* abaikan */
    }
    setShowIntro(false)
    lenisRef.current?.start()
  }, [])

  // ── Magnetic CTA (delegasi event, aman untuk elemen dinamis) ─────────────
  React.useEffect(() => {
    if (prefersReducedMotion()) return
    if (!window.matchMedia('(hover: hover)').matches) return

    let current: HTMLElement | null = null

    const release = (el: HTMLElement | null) => {
      if (!el) return
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.8,
        ease: 'elastic.out(1, 0.45)',
        overwrite: 'auto',
        clearProps: 'x,y,transform',
      })
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const target = (e.target as Element | null)?.closest?.(
        MAGNETIC_SELECTOR
      ) as HTMLElement | null

      if (target !== current) {
        release(current)
        current = target
      }
      if (!current) return
      if (
        (current as HTMLButtonElement).disabled ||
        current.hasAttribute('data-m-hidden')
      )
        return

      const r = current.getBoundingClientRect()
      const x = (e.clientX - (r.left + r.width / 2)) * 0.22
      const y = (e.clientY - (r.top + r.height / 2)) * 0.32
      gsap.to(current, { x, y, duration: 0.45, ease: 'power3.out', overwrite: 'auto' })
    }

    const onLeaveWindow = () => {
      release(current)
      current = null
    }

    document.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeaveWindow)
    return () => {
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeaveWindow)
    }
  }, [])

  const value = React.useMemo<MotionLayerValue>(
    () => ({
      lenis,
      scrollToTop: (immediate = false) => {
        const l = lenisRef.current
        if (l) l.scrollTo(0, { immediate, force: true, duration: 1.1 })
        else window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' })
      },
    }),
    [lenis]
  )

  return (
    <MotionLayerContext.Provider value={value}>
      <MotionConfig reducedMotion="user">
        {children}
        {showIntro && <Preloader onDone={finishIntro} />}
      </MotionConfig>
    </MotionLayerContext.Provider>
  )
}

/** Tirai pembuka — hanya sekali per sesi browser. */
function Preloader({ onDone }: { onDone: () => void }) {
  return (
    <motion.div
      aria-hidden="true"
      className="no-print fixed inset-0 z-[200] flex flex-col items-center justify-center gap-[14px] bg-[#800020] text-[#faf7f2]"
      initial={{ y: '0%' }}
      animate={{ y: '-100%' }}
      transition={{ delay: 1.15, duration: 0.95, ease: EASE_IN_OUT }}
      onAnimationComplete={onDone}
    >
      <motion.span
        style={{ fontFamily: 'var(--font-head)' }}
        className="text-[40px] leading-[1.25] sm:text-[56px]"
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        Rias Pesta
      </motion.span>
      <motion.span
        className="text-[10px] font-semibold tracking-[0.32em]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.85 }}
        transition={{ delay: 0.35, duration: 0.8 }}
      >
        WEDDING &amp; CELEBRATION
      </motion.span>
      <motion.span
        className="mt-[10px] block h-px w-[120px] origin-left bg-[#faf7f2]/70"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.2, duration: 0.9, ease: EASE_IN_OUT }}
      />
    </motion.div>
  )
}
