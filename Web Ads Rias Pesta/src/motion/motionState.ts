import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export { gsap, ScrollTrigger }

/** true bila pengunjung meminta animasi dikurangi (OS setting). */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/**
 * Waktu (performance.now) sampai intro/preloader selesai.
 * Reveal pertama di-delay sampai titik ini supaya hero tidak "habis"
 * sebelum tirai preloader terangkat.
 */
export const motionState = {
  introUntil: 0,
}

export function introDelay(): number {
  return Math.max(0, (motionState.introUntil - performance.now()) / 1000)
}
