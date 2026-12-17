'use client'

import { RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Pill } from '@/components/ds'
import { atBottom, passedMid } from '@/lib/scroll'

/** start when this share of the box has passed mid-screen */
const TRIGGER = 2 / 3
/** ms between pills leaving the spout */
const STAGGER = 110
/** spout width as share of box width */
const SPOUT = 0.14

const QUERY = '(prefers-reduced-motion: reduce)'
function subscribe(cb: () => void) {
  const m = window.matchMedia(QUERY)
  m.addEventListener?.('change', cb)
  return () => m.removeEventListener?.('change', cb)
}
const reducedMotion = () => window.matchMedia(QUERY).matches

/**
 * Skills as pills that pour from a narrow spout into an invisible box and pile up
 * (hourglass sand), using matter-js. Starts once 2/3 of the box passes mid-screen
 * (or the page bottom is reached while the box is on screen, since a last section can't pass mid).
 * Reduced motion: plain wrap.
 */
export function SkillDrop({ skills, label }: { skills: string[]; label: string }) {
  const still = useSyncExternalStore(subscribe, reducedMotion, () => false)
  /** bumped by Replay: 0 = wait for scroll trigger, >0 = drop now */
  const [run, setRun] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const items = useRef<(HTMLLIElement | null)[]>([])

  useEffect(() => {
    const el = box.current
    if (still || !el) return
    for (const li of items.current) if (li) li.style.opacity = '0'
    let raf = 0
    let timer = 0
    let cancelled = false
    let cleanupWorld = () => {}

    const start = async () => {
      window.removeEventListener('scroll', onScroll)
      await document.fonts?.ready
      const M = await import('matter-js')
      if (cancelled) return
      const W = el.clientWidth
      const H = el.clientHeight
      const engine = M.Engine.create({ enableSleeping: true })
      const wall = { isStatic: true }
      M.Composite.add(engine.world, [
        M.Bodies.rectangle(W / 2, H + 50, W * 2, 100, wall),
        M.Bodies.rectangle(-50, 0, 100, H * 4, wall),
        M.Bodies.rectangle(W + 50, 0, 100, H * 4, wall),
      ])
      const sizes = items.current.map((li) => ({ w: li?.offsetWidth ?? 0, h: li?.offsetHeight ?? 0 }))
      const bodies: { body: Matter.Body; li: HTMLLIElement; w: number; h: number }[] = []
      let next = 0

      const drop = () => {
        const li = items.current[next]
        const { w, h } = sizes[next]
        next++
        if (!li) return
        const x = W / 2 + (Math.random() - 0.5) * W * SPOUT
        const body = M.Bodies.rectangle(x, -h, w, h, {
          chamfer: { radius: h / 2 },
          angle: (Math.random() - 0.5) * 0.6,
          restitution: 0.2,
          friction: 0.2,
          frictionStatic: 0.45,
          density: 0.002,
        })
        // heavier to spin: pills tilt and lean but rarely land upside down
        M.Body.setInertia(body, body.inertia * 6)
        M.Composite.add(engine.world, body)
        bodies.push({ body, li, w, h })
        if (next < sizes.length) timer = window.setTimeout(drop, STAGGER)
      }

      const tick = () => {
        M.Engine.update(engine, 1000 / 60)
        for (const { body, li, w, h } of bodies) {
          li.style.transform = `translate3d(${body.position.x - w / 2}px, ${body.position.y - h / 2}px, 0) rotate(${body.angle}rad)`
          li.style.opacity = '1'
        }
        const settled = next >= sizes.length && bodies.every((b) => b.body.isSleeping)
        raf = settled ? 0 : requestAnimationFrame(tick)
      }

      drop()
      raf = requestAnimationFrame(tick)
      cleanupWorld = () => {
        M.Engine.clear(engine)
        M.Composite.clear(engine.world, false)
      }
    }

    const onScroll = () => {
      const r = el.getBoundingClientRect()
      const past = passedMid(r.top, r.height, window.innerHeight) >= TRIGGER
      const end = r.top < window.innerHeight && atBottom(window.scrollY, window.innerHeight, document.documentElement.scrollHeight)
      if (past || end) start()
    }
    if (run > 0) start()
    else {
      window.addEventListener('scroll', onScroll, { passive: true })
      onScroll()
    }

    return () => {
      cancelled = true
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      cleanupWorld()
    }
  }, [still, run])

  const heading = (
    <div className="flex items-center justify-between gap-3 md:col-span-12">
      <h2 className="text-eyebrow font-semibold">{label}</h2>
      {!still && (
        <button
          type="button"
          aria-label="Replay"
          title="Replay"
          onClick={() => setRun((n) => n + 1)}
          className="inline-flex size-9 items-center justify-center rounded-full text-fill-2 motion-safe:transition-colors hover:bg-surface hover:text-muted-2 focus-visible:ring-2 focus-visible:ring-blue focus-visible:outline-none"
        >
          <RotateCcw aria-hidden="true" className="size-[18px]" />
        </button>
      )}
    </div>
  )

  if (still) {
    return (
      <>
        {heading}
        <ul aria-label="Skills and tools" className="flex flex-wrap gap-2.5 md:col-span-12">
        {skills.map((s) => (
          <li key={s}>
            <Pill size="lg">{s}</Pill>
          </li>
        ))}
        </ul>
      </>
    )
  }

  return (
    <>
      {heading}
      <div ref={box} data-drop-box className="relative h-[600px] overflow-hidden rounded-tile shadow-[inset_0_2px_16px_rgb(0_0_0/0.045)] md:col-span-12 md:h-[320px]">
      <ul aria-label="Skills and tools">
        {skills.map((s, i) => (
          <li
            key={s}
            ref={(n) => {
              items.current[i] = n
            }}
            className="absolute top-0 left-0 opacity-0 will-change-transform"
          >
            <Pill size="lg">{s}</Pill>
          </li>
        ))}
      </ul>
      </div>
    </>
  )
}
