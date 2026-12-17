'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { Work } from '@/content/types'
import { Cover } from '@/components/ds'

const W = 360
const H = 240
/** follow lag (0–1, higher = snappier) */
const FOLLOW = 0.14
/** tilt per px of lag, capped */
const TILT = 0.06
const MAX_TILT = 10

const metric = (w: Work) => w.steps.result.bigNumber ?? w.coverFallback.text

/**
 * Outcome rows. On hover devices a cover preview follows the cursor with a spring lag,
 * tilts with speed, opens with a clip reveal and crossfades between works. Reduced motion: no lag/tilt.
 */
export function WorkRows({ works }: { works: Work[] }) {
  const wrap = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<number | null>(null)
  const shown = active !== null
  /** last hovered work: the slide stays put while the preview closes */
  const [slide, setSlide] = useState(0)

  useEffect(() => {
    const el = wrap.current
    const c = card.current
    if (!el || !c) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const target = { x: 0, y: 0 }
    const pos = { x: 0, y: 0 }
    let raf = 0
    let primed = false

    const tick = () => {
      const k = still ? 1 : FOLLOW
      pos.x += (target.x - pos.x) * k
      pos.y += (target.y - pos.y) * k
      const tilt = still ? 0 : Math.max(-MAX_TILT, Math.min(MAX_TILT, (target.x - pos.x) * TILT))
      c.style.transform = `translate3d(${pos.x - W / 2}px, ${pos.y - H / 2}px, 0) rotate(${tilt}deg)`
      raf = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.3 ? requestAnimationFrame(tick) : 0
    }
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      target.x = e.clientX - r.left
      target.y = e.clientY - r.top
      if (!primed) {
        pos.x = target.x
        pos.y = target.y
        primed = true
      }
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const onLeave = () => {
      primed = false
    }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <div ref={wrap} className="relative md:col-span-12" onPointerLeave={() => setActive(null)}>
      <ul className="group/list">
        {works.map((w, i) => (
          <li key={w.slug}>
            <Link
              href={`/works/${w.slug}`}
              onPointerEnter={() => {
                setActive(i)
                setSlide(i)
              }}
              onFocus={() => setActive(null)}
              className="group grid grid-cols-12 items-center gap-x-6 gap-y-2 rounded-tile py-8 motion-safe:transition-opacity motion-safe:duration-300 group-hover/list:not-hover:opacity-30 focus-visible:ring-2 focus-visible:ring-blue focus-visible:outline-none md:py-10"
            >
              <span className="col-span-2 text-body text-muted tabular-nums md:col-span-1">{String(i + 1).padStart(2, '0')}</span>
              <div className="col-span-10 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out md:col-span-7 motion-safe:group-hover:translate-x-3">
                <p className="text-eyebrow font-semibold md:text-subhead">{w.title}</p>
                <p className="mt-1 text-body text-muted-2">{w.summary}</p>
              </div>
              <span className="col-span-6 col-start-3 text-body-sm text-muted md:col-span-2 md:col-start-auto">{w.tag}</span>
              <span className="col-span-4 text-right text-subhead font-semibold tabular-nums md:col-span-2 md:text-headline-sm">{metric(w)}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div
        ref={card}
        data-preview
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-10 hidden will-change-transform [@media(hover:hover)]:block"
        style={{ width: W, height: H }}
      >
        <div
          className="size-full overflow-hidden rounded-tile shadow-[0_24px_48px_-12px_rgb(0_0_0/0.25)] motion-safe:transition-[clip-path] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-opacity motion-reduce:duration-200"
          style={{
            clipPath: shown ? 'inset(0% round 24px)' : 'inset(50% 50% 50% 50% round 24px)',
            opacity: shown ? 1 : undefined,
          }}
        >
          <div className="relative size-full">
            {works.map((w, i) => (
              <div
                key={w.slug}
                data-preview-slide
                className="absolute inset-0 transition-opacity duration-300 ease-out"
                style={{ opacity: i === slide ? 1 : 0 }}
              >
                <Cover image={w.cover} alt="" fallback={w.coverFallback} className="size-full rounded-none" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
