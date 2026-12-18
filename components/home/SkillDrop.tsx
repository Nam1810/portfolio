'use client'

import { RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Pill } from '@/components/ds'
import { clampToBox, escaped } from '@/lib/drag'
import { atBottom, passedMid } from '@/lib/scroll'

/** start when this share of the box has passed mid-screen */
const TRIGGER = 0.45
/** ms without a size change before dropping again */
const RESIZE_WAIT = 200
/** ms between pills leaving the spout */
const STAGGER = 110
/** spout width as share of box width */
const SPOUT = 0.14
/** how hard a held pill is pulled to the pointer (0–1) */
const GRIP = 0.18
/** px per step: faster pills could tunnel through the walls */
const MAX_SPEED = 40

const QUERY = '(prefers-reduced-motion: reduce)'
function subscribe(cb: () => void) {
  const m = window.matchMedia(QUERY)
  m.addEventListener?.('change', cb)
  return () => m.removeEventListener?.('change', cb)
}
const reducedMotion = () => window.matchMedia(QUERY).matches

/**
 * Skills as pills that pour from a narrow spout into an invisible box and pile up
 * (hourglass sand), using matter-js. Starts once the box is about centred on screen
 * (or the page bottom is reached while the box is on screen, since a last section can't pass mid).
 * Pills can then be picked up, swung into the others and thrown.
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
    /** box width the pills were dropped into; 0 = not yet */
    let dropped = 0
    let resizing = 0

    const start = async () => {
      window.removeEventListener('scroll', onScroll)
      await document.fonts?.ready
      const M = await import('matter-js')
      if (cancelled) return
      const W = el.clientWidth
      dropped = W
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

      let held: { id: number; li: HTMLLIElement; pull: Matter.Constraint } | null = null

      const tick = () => {
        M.Engine.update(engine, 1000 / 60)
        for (const { body, h } of bodies) {
          if (body.speed > MAX_SPEED) M.Body.setSpeed(body, MAX_SPEED)
          const { x, y } = body.position
          // squeezed into a wall by a hard shove: put it back (2px slack = normal contact overlap)
          const half = h / 2 - 2
          if (escaped(x, y, W, H, half)) {
            M.Body.setPosition(body, { x: Math.min(W - half, Math.max(half, x)), y: Math.min(H - half, y) })
            M.Body.setVelocity(body, { x: 0, y: 0 })
          }
        }
        for (const { body, li, w, h } of bodies) {
          li.style.transform = `translate3d(${body.position.x - w / 2}px, ${body.position.y - h / 2}px, 0) rotate(${body.angle}rad)`
          li.style.opacity = '1'
        }
        const settled = !held && next >= sizes.length && bodies.every((b) => b.body.isSleeping)
        raf = settled ? 0 : requestAnimationFrame(tick)
      }

      const pointer = (e: PointerEvent) => {
        const r = el.getBoundingClientRect()
        return clampToBox(e.clientX - r.left, e.clientY - r.top, W, H)
      }
      const onGrab = (e: PointerEvent) => {
        if (held || e.button !== 0) return
        const hit = bodies.find((b) => b.li.contains(e.target as Node))
        if (!hit) return
        const p = pointer(e)
        // held where it was grabbed, so an end grip swings the pill around
        const pull = M.Constraint.create({
          pointA: p,
          bodyB: hit.body,
          pointB: { x: p.x - hit.body.position.x, y: p.y - hit.body.position.y },
          length: 0,
          stiffness: GRIP,
          damping: 0.1,
        })
        // wake the whole pile: it may have been leaning on this one
        for (const { body, li } of bodies) {
          M.Sleeping.set(body, false)
          li.style.zIndex = ''
        }
        hit.li.style.zIndex = '1'
        hit.li.setPointerCapture(e.pointerId)
        M.Composite.add(engine.world, pull)
        held = { id: e.pointerId, li: hit.li, pull }
        if (!raf) raf = requestAnimationFrame(tick)
      }
      const onDrag = (e: PointerEvent) => {
        if (held?.id !== e.pointerId) return
        held.pull.pointA = pointer(e)
        if (held.pull.bodyB) M.Sleeping.set(held.pull.bodyB, false)
      }
      const onRelease = (e: PointerEvent) => {
        if (held?.id !== e.pointerId) return
        M.Composite.remove(engine.world, held.pull)
        held = null
      }
      el.addEventListener('pointerdown', onGrab)
      el.addEventListener('pointermove', onDrag)
      el.addEventListener('pointerup', onRelease)
      el.addEventListener('pointercancel', onRelease)

      drop()
      raf = requestAnimationFrame(tick)
      cleanupWorld = () => {
        el.removeEventListener('pointerdown', onGrab)
        el.removeEventListener('pointermove', onDrag)
        el.removeEventListener('pointerup', onRelease)
        el.removeEventListener('pointercancel', onRelease)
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
    // phone turned or window resized: the walls moved, so drop again
    const ro = new ResizeObserver(() => {
      clearTimeout(resizing)
      if (dropped && el.clientWidth !== dropped) resizing = window.setTimeout(() => setRun((n) => n + 1), RESIZE_WAIT)
    })
    ro.observe(el)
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
      clearTimeout(resizing)
      ro.disconnect()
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
          className="inline-flex size-9 items-center justify-center rounded-full text-fill-2 motion-safe:transition-colors hover:text-muted-2 focus-visible:ring-2 focus-visible:ring-blue focus-visible:outline-none"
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
      <div ref={box} data-drop-box className="relative h-[37.5rem] overflow-hidden rounded-tile shadow-[inset_0_2px_16px_rgb(0_0_0/0.045)] md:col-span-12 md:h-[27.5rem]">
      <ul aria-label="Skills and tools">
        {skills.map((s, i) => (
          <li
            key={s}
            ref={(n) => {
              items.current[i] = n
            }}
            className="absolute top-0 left-0 cursor-grab touch-pan-y opacity-0 select-none will-change-transform active:cursor-grabbing"
          >
            <Pill size="lg">{s}</Pill>
          </li>
        ))}
      </ul>
      </div>
    </>
  )
}
