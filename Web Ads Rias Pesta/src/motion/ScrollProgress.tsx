import { motion, useScroll, useSpring } from 'motion/react'

/** Garis tipis di atas layar yang mengikuti progress scroll halaman. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    restDelta: 0.001,
  })

  return (
    <motion.div
      aria-hidden="true"
      className="no-print pointer-events-none fixed left-0 right-0 top-0 z-[95] h-[2px] origin-left bg-[#800020]"
      style={{ scaleX }}
    />
  )
}
