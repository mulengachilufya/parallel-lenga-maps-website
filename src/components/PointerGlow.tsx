'use client'

import { useEffect, useRef } from 'react'
import styles from './PointerGlow.module.css'

export default function PointerGlow() {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const light = ref.current
    const surface = light?.parentElement
    if (!light || !surface) return
    const motion = window.matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)')

    function hide() {
      light?.removeAttribute('data-visible')
    }

    function follow(event: PointerEvent) {
      if (!light || !surface || !motion.matches || event.pointerType === 'touch') return
      const { left, top } = surface.getBoundingClientRect()
      light.style.setProperty('--pointer-x', `${event.clientX - left}px`)
      light.style.setProperty('--pointer-y', `${event.clientY - top}px`)
      light.setAttribute('data-visible', 'true')
    }

    surface.addEventListener('pointermove', follow, { passive: true })
    surface.addEventListener('pointerleave', hide)
    surface.addEventListener('pointercancel', hide)
    motion.addEventListener('change', hide)

    return () => {
      surface.removeEventListener('pointermove', follow)
      surface.removeEventListener('pointerleave', hide)
      surface.removeEventListener('pointercancel', hide)
      motion.removeEventListener('change', hide)
    }
  }, [])

  return <span ref={ref} className={styles.light} aria-hidden="true" />
}
