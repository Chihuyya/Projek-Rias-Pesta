import React from 'react'
import {
  gsap,
  ScrollTrigger,
  introDelay,
  prefersReducedMotion,
} from './motionState'

/**
 * Engine animasi otomatis berbasis GSAP + ScrollTrigger.
 *
 * Tidak mengubah markup apa pun: engine memindai isi halaman, menentukan
 * "atom" yang layak dianimasikan (heading, paragraf, tombol, kartu, gambar,
 * grup input), lalu memberi masing-masing reveal saat masuk viewport.
 * Elemen yang muncul belakangan (katalog dari API, filter, dsb.) ikut
 * ditangani lewat MutationObserver.
 */

type AtomType = 'heading' | 'image' | 'card' | 'text'

const LEAF_TAGS = new Set([
  'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
  'P', 'BUTTON', 'A', 'ARTICLE', 'TABLE', 'LABEL', 'IMG', 'SVG',
  'UL', 'OL', 'INPUT', 'SELECT', 'TEXTAREA', 'HR',
])
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'BR', 'OPTION', 'TEMPLATE'])
const FORM_CONTROLS = 'input,select,textarea'

function isRendered(el: HTMLElement): boolean {
  if (el.offsetWidth > 0 || el.offsetHeight > 0) return true
  return getComputedStyle(el).display === 'contents'
}

function isImageWrapper(el: HTMLElement): boolean {
  return el.children.length === 1 && el.children[0].tagName === 'IMG'
}

function isLeaf(el: HTMLElement): boolean {
  if (LEAF_TAGS.has(el.tagName)) return true
  if (el.children.length === 0) return true
  if (el.tagName === 'DIV') {
    if (isImageWrapper(el)) return true
    if (el.children.length <= 3 && el.querySelector(FORM_CONTROLS)) return true
  }
  return false
}

function classify(el: HTMLElement): AtomType {
  if (/^H[1-4]$/.test(el.tagName)) return 'heading'
  if (el.tagName === 'ARTICLE') return 'card'
  if (el.tagName === 'IMG' || isImageWrapper(el)) return 'image'
  return 'text'
}

function collectAtoms(root: HTMLElement, seen: WeakSet<Element>): HTMLElement[] {
  const out: HTMLElement[] = []
  const walk = (parent: HTMLElement) => {
    for (const child of Array.from(parent.children) as HTMLElement[]) {
      if (SKIP_TAGS.has(child.tagName)) continue
      if (seen.has(child)) continue
      if (child.closest('.fixed, [data-motion-skip]')) continue
      if (!isRendered(child)) continue
      if (isLeaf(child)) out.push(child)
      else walk(child)
    }
  }
  walk(root)
  return out
}

/**
 * Titik scroll saat elemen dianggap "masuk": top elemen menyentuh 92% tinggi
 * viewport. Dibatasi ke maxScroll supaya elemen di dasar halaman (footer)
 * tetap bisa tercapai, tapi elemen yang sudah terlihat di atas tetap
 * ter-trigger saat dibuat (nilai negatif sengaja dibiarkan).
 */
function startPosition(self: ScrollTrigger): number {
  const el = self.trigger as HTMLElement
  const top = el.getBoundingClientRect().top + window.scrollY
  const natural = top - window.innerHeight * 0.92
  return Math.min(natural, ScrollTrigger.maxScroll(window) - 2)
}

const byDocumentOrder = (a: Element, b: Element) =>
  a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1

export interface AutoMotionOptions {
  enabled?: boolean
  /** parallax gambar besar (tinggi wrapper ≥ nilai ini, px). */
  parallaxMinHeight?: number
}

export function useAutoMotion(
  ref: React.RefObject<HTMLElement | null>,
  { enabled = true, parallaxMinHeight = 300 }: AutoMotionOptions = {}
) {
  React.useLayoutEffect(() => {
    const root = ref.current
    if (!root || !enabled || prefersReducedMotion()) return

    const ctx = gsap.context(() => {}, root)
    const seen = new WeakSet<Element>()
    const revealed = new WeakSet<Element>()
    const headingLines = new WeakMap<Element, HTMLElement[]>()
    let refreshTimer = 0

    // ── prepare: set keadaan awal (tersembunyi) ───────────────────────────
    const prepare = (el: HTMLElement) => {
      const type = classify(el)
      el.setAttribute('data-m', type)
      el.setAttribute('data-m-hidden', '1')

      if (type === 'heading') {
        const lines = Array.from(
          el.querySelectorAll<HTMLElement>(':scope > span.block')
        )
        if (lines.length > 0) {
          headingLines.set(el, lines)
          el.style.overflow = 'hidden'
          el.style.paddingBottom = '0.12em'
          el.style.marginBottom = '-0.12em'
          gsap.set(lines, { yPercent: 115 })
        } else {
          gsap.set(el, { opacity: 0, y: 34 })
        }
        return
      }

      if (type === 'card') {
        gsap.set(el, { opacity: 0, y: 64 })
        const img = el.querySelector<HTMLImageElement>('img')
        if (img) {
          // jangan biarkan transition CSS "transform" ikut menghaluskan GSAP
          img.style.transitionProperty = 'scale'
          gsap.set(img, { scale: 1.22 })
        }
        return
      }

      if (type === 'image') {
        const wrapper = el
        const img =
          el.tagName === 'IMG' ? null : el.querySelector<HTMLImageElement>('img')
        wrapper.style.overflow = 'hidden'
        gsap.set(wrapper, { clipPath: 'inset(0% 0% 100% 0%)' })

        if (img) {
          img.style.transitionProperty = 'scale'
          const big = wrapper.offsetHeight >= parallaxMinHeight
          if (big) {
            gsap.fromTo(
              img,
              { yPercent: -8, scale: 1.18 },
              {
                yPercent: 8,
                scale: 1.18,
                ease: 'none',
                scrollTrigger: {
                  trigger: wrapper,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: true,
                },
              }
            )
          } else {
            gsap.set(img, { scale: 1.25 })
          }
        }
        return
      }

      gsap.set(el, { opacity: 0, y: 28 })
    }

    // ── reveal: animasi masuk ─────────────────────────────────────────────
    const reveal = (el: HTMLElement, order: number, base: number) => {
      if (revealed.has(el)) return
      revealed.add(el)
      el.removeAttribute('data-m-hidden')

      const type = (el.getAttribute('data-m') as AtomType) || 'text'
      const delay = base + Math.min(order, 7) * 0.09

      if (type === 'heading') {
        const lines = headingLines.get(el)
        if (lines) {
          gsap.to(lines, {
            yPercent: 0,
            duration: 1.25,
            ease: 'power4.out',
            stagger: 0.13,
            delay,
            clearProps: 'transform',
            onComplete: () => {
              el.style.overflow = ''
              el.style.paddingBottom = ''
              el.style.marginBottom = ''
            },
          })
        } else {
          gsap.to(el, {
            opacity: 1,
            y: 0,
            duration: 1.1,
            ease: 'power3.out',
            delay,
            clearProps: 'opacity,transform',
          })
        }
        return
      }

      if (type === 'card') {
        gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: 1.1,
          ease: 'power3.out',
          delay,
          clearProps: 'opacity,transform',
        })
        const img = el.querySelector<HTMLImageElement>('img')
        if (img) {
          gsap.to(img, {
            scale: 1,
            duration: 1.7,
            ease: 'power3.out',
            delay,
            clearProps: 'transform',
          })
        }
        return
      }

      if (type === 'image') {
        const d = base + Math.min(order, 4) * 0.06
        gsap.to(el, {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.3,
          ease: 'power3.inOut',
          delay: d,
          clearProps: 'clipPath',
        })
        const img = el.tagName === 'IMG' ? null : el.querySelector('img')
        // gambar kecil: zoom-out halus (gambar besar sudah ditangani parallax)
        if (img && el.offsetHeight < parallaxMinHeight) {
          gsap.to(img, {
            scale: 1,
            duration: 1.8,
            ease: 'power3.out',
            delay: d,
            clearProps: 'transform',
          })
        }
        return
      }

      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 0.95,
        ease: 'power3.out',
        delay,
        clearProps: 'opacity,transform',
      })
    }

    // ── scan: temukan atom baru & pasang ScrollTrigger ────────────────────
    const scan = () =>
      ctx.add(() => {
        const atoms = collectAtoms(root, seen)
        if (atoms.length === 0) return
        atoms.forEach((a) => {
          seen.add(a)
          prepare(a)
        })

        ScrollTrigger.batch(atoms, {
          start: startPosition,
          end: '+=100000',
          interval: 0.1,
          batchMax: 12,
          onEnter: (batch) => {
            const base = introDelay()
            ;(batch as HTMLElement[])
              .slice()
              .sort(byDocumentOrder)
              .forEach((el, i) => reveal(el, i, base))
          },
        })

        window.clearTimeout(refreshTimer)
        refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 250)
      })

    scan()

    const observer = new MutationObserver(() => scan())
    observer.observe(root, { childList: true, subtree: true })

    // Jaring pengaman: kalau ada elemen yang entah kenapa belum terbuka
    // padahal sudah berada di/atas viewport, buka paksa.
    const safety = window.setTimeout(() => {
      root.querySelectorAll<HTMLElement>('[data-m-hidden]').forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) {
          reveal(el, 0, 0)
        }
      })
    }, 5000)

    return () => {
      observer.disconnect()
      window.clearTimeout(safety)
      window.clearTimeout(refreshTimer)
      ctx.revert()
    }
  }, [ref, enabled, parallaxMinHeight])
}
