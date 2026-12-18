'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** degrees at the edge of the window */
const MAX = 12

const unit = (n: number) => Math.max(-1, Math.min(1, n))

/** 3D lean toward the cursor anywhere on the page (ref: meshlabs-ai.vercel.app/about). Still on touch / reduced motion. */
export function Tilt({ className, children }: { className?: string; children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const s = stage.current
    const c = card.current
    if (!s || !c) return
    const root = document.documentElement
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      // the stage never turns, so its box is a steady reference
      const r = s.getBoundingClientRect()
      const x = unit((e.clientX - r.left - r.width / 2) / (window.innerWidth / 2))
      const y = unit((e.clientY - r.top - r.height / 2) / (window.innerHeight / 2))
      c.style.transitionDuration = '300ms'
      // 0 - … avoids "-0.00"
      c.style.transform = `rotateX(${(0 - y * MAX).toFixed(2)}deg) rotateY(${(x * MAX).toFixed(2)}deg)`
    }
    const onLeave = () => {
      c.style.transitionDuration = ''
      c.style.transform = ''
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    root.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <div ref={stage} data-tilt className={cn('perspective-[1200px]', className)}>
      <div ref={card} className="motion-safe:transition-transform motion-safe:duration-600 motion-safe:ease-[cubic-bezier(0.23,1,0.32,1)]">
        {children}
      </div>
    </div>
  )
}
