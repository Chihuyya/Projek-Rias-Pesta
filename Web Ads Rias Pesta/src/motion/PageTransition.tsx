import React from 'react'
import { AnimatePresence, animate, motion, useReducedMotion } from 'motion/react'
import { useMotionLayer } from './MotionProvider'
import { useAutoMotion } from './useAutoMotion'

const EASE_IN_OUT = [0.76, 0, 0.24, 1] as const

/**
 * Beberapa route memakai komponen halaman yang sama (state-nya tidak boleh
 * di-reset), jadi mereka dikelompokkan ke satu key transisi.
 */
export function pageKeyOf(route: string): string {
  if (route === 'katalog' || route === 'katalog-kosong') return 'katalog'
  if (route === 'rincian-dp' || route === 'pelunasan') return 'rincian'
  return route
}

function PageFrame({
  children,
  reduced,
  autoMotion,
}: {
  children: React.ReactNode
  reduced: boolean
  autoMotion: boolean
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  useAutoMotion(ref, { enabled: autoMotion })

  return (
    <motion.div
      ref={ref}
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduced ? undefined : { opacity: 0, y: -18 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function PageTransition({
  route,
  children,
}: {
  route: string
  children: React.ReactNode
}) {
  const reduced = !!useReducedMotion()
  const { scrollToTop } = useMotionLayer()
  const curtain = React.useRef<HTMLDivElement>(null)
  const prevRoute = React.useRef(route)
  const pageKey = pageKeyOf(route)

  React.useEffect(() => {
    const prev = prevRoute.current
    if (prev === route) return
    prevRoute.current = route

    // route berganti tapi halaman sama → cukup gulir ke atas dengan halus
    if (pageKeyOf(prev) === pageKeyOf(route)) {
      scrollToTop(false)
      return
    }

    const el = curtain.current
    if (reduced || !el) return
    el.style.visibility = 'visible'
    el.style.transformOrigin = 'bottom'
    animate(el, { scaleY: [0, 1] }, { duration: 0.5, ease: EASE_IN_OUT })
  }, [route, reduced, scrollToTop])

  const handleExitComplete = () => {
    scrollToTop(true)
    const el = curtain.current
    if (!el || reduced) return
    el.style.transformOrigin = 'top'
    animate(
      el,
      { scaleY: [1, 0] },
      { duration: 0.65, delay: 0.05, ease: EASE_IN_OUT }
    ).then(() => {
      el.style.visibility = 'hidden'
    })
  }

  return (
    <>
      <AnimatePresence mode="wait" initial={false} onExitComplete={handleExitComplete}>
        <PageFrame
          key={pageKey}
          reduced={reduced}
          autoMotion={route !== 'invoice'}
        >
          {children}
        </PageFrame>
      </AnimatePresence>

      {/* tirai transisi antar halaman */}
      <div
        ref={curtain}
        aria-hidden="true"
        className="no-print pointer-events-none fixed inset-0 z-[80] bg-[#800020]"
        style={{ visibility: 'hidden', transform: 'scaleY(0)' }}
      />
    </>
  )
}
