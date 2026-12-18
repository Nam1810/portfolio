'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** degrees at the edge of the photo */
const MAX = 12
/** px around the photo where the effect builds up from nothing to full */
export const PAD = 80

const unit = (n: number) => Math.max(-1, Math.min(1, n))

/** Box to react to, in window px: a [data-tilt-area] child (e.g. the visible part of a cut-out) or the whole stage. */
function areaOf(stage: HTMLElement) {
  const s = stage.getBoundingClientRect()
  const area = stage.querySelector<HTMLElement>('[data-tilt-area]')
  if (!area) return s
  // offsets ignore the tilt itself, so the box stays steady while the photo turns
  let { left, top } = s
  for (let el: HTMLElement | null = area; el && el !== stage; el = el.offsetParent as HTMLElement | null) {
    left += el.offsetLeft
    top += el.offsetTop
  }
  return { left, top, width: area.offsetWidth, height: area.offsetHeight }
}

/**
 * 3D lean toward the cursor (look: meshlabs-ai.vercel.app/about) while it is over the photo; eases in across PAD
 * around it. Still on touch / reduced motion.
 */
export function Tilt({ className, children }: { className?: string; children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const s = stage.current
    const c = card.current
    if (!s || !c) return
    const root = document.documentElement
    const onLeave = () => {
      c.style.transitionDuration = ''
      c.style.transform = ''
      for (const v of ['--glare-x', '--glare-y', '--glare']) c.style.removeProperty(v)
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const r = areaOf(s)
      const dx = e.clientX - r.left - r.width / 2
      const dy = e.clientY - r.top - r.height / 2
      const outside = Math.hypot(Math.max(0, Math.abs(dx) - r.width / 2), Math.max(0, Math.abs(dy) - r.height / 2))
      if (outside >= PAD) return onLeave()
      const near = 1 - outside / PAD
      const ease = near * near * (3 - 2 * near)
      const x = unit(dx / (r.width / 2)) * ease
      const y = unit(dy / (r.height / 2)) * ease
      c.style.transitionDuration = '300ms'
      // 0 - … avoids "-0.00"
      c.style.transform = `rotateX(${(0 - y * MAX).toFixed(2)}deg) rotateY(${(x * MAX).toFixed(2)}deg)`
      // light for .photo-glare: sits on the cursor's side, stronger the more it leans
      c.style.setProperty('--glare-x', `${(50 + x * 50).toFixed(1)}%`)
      c.style.setProperty('--glare-y', `${(50 + y * 50).toFixed(1)}%`)
      c.style.setProperty('--glare', (ease * (0.4 + 0.6 * Math.min(1, Math.hypot(x, y) / ease))).toFixed(2))
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    root.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <div ref={stage} data-tilt className={cn('relative perspective-[1200px]', className)}>
      <div ref={card} className="transform-3d motion-safe:transition-[transform,--glare,--glare-x,--glare-y] motion-safe:duration-600 motion-safe:ease-[cubic-bezier(0.23,1,0.32,1)]">
        {children}
      </div>
    </div>
  )
}
