import React from 'react'
import { animate, useInView, useReducedMotion } from 'motion/react'
import { formatRpWireframe } from '../lib/wireframeData'

/** Harga yang menghitung naik saat masuk viewport (format Rupiah yang sama). */
export function CountUpRp({ value }: { value: number }) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -8% 0px' })
  const reduced = useReducedMotion()
  const [display, setDisplay] = React.useState(() =>
    reduced ? value : 0
  )

  React.useEffect(() => {
    if (reduced) {
      setDisplay(value)
      return
    }
    if (!inView) return
    const controls = animate(0, value, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(v),
      onComplete: () => setDisplay(value),
    })
    return () => controls.stop()
  }, [inView, value, reduced])

  return <span ref={ref}>{formatRpWireframe(display)}</span>
}
