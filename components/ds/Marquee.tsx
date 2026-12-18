'use client'

import { useRef, useState, type CSSProperties } from 'react'
import { cn } from '@/lib/utils'
import { Pill } from './Pill'

/** enough copies to fill very wide windows; keep in step with @keyframes marquee */
const COPIES = 4
/** seconds per item: the same speed however long the list is */
const PACE = 4
const SPEEDS = [1, 2, 5, 100, 100_000]
/** px per second at x1 (a pill with its gap is ~180px wide, one passes every PACE seconds) */
const PX_PER_S = 45
/** seconds a film camera's shutter is open: 24fps, 180° */
const SHUTTER = 1 / 48
/** px; past this it is one solid beam anyway */
const MAX_SMEAR = 110

/** Sideways blur (gaussian, px) at a speed: the distance covered while the shutter is open. */
export function smearAt(speed: number): number {
  // a streak of length L spreads like a gaussian of L / √12
  const px = (speed * PX_PER_S * SHUTTER) / Math.sqrt(12)
  return px < 0.5 ? 0 : Math.min(px, MAX_SMEAR)
}

/** CSS blur goes every way; blurring the strip squeezed this much, then stretching it back, leaves only sideways blur */
const SQUEEZE = 100

/**
 * Full-width strip of pills that scrolls sideways forever, fading at both ends. Pauses under the cursor.
 * The x1 button under its right end steps through the speeds.
 * Reduced motion: plain wrapped list.
 */
export function Marquee({ items, label, className }: { items: string[]; label: string; className?: string }) {
  const track = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const speed = SPEEDS[step]
  const smear = smearAt(speed)

  const name = `x${speed.toLocaleString('en-US')}`

  const nextSpeed = () => {
    const next = (step + 1) % SPEEDS.length
    setStep(next)
    // the running animation changes pace where it is; a new duration would make it jump
    for (const a of track.current?.getAnimations() ?? []) a.updatePlaybackRate(SPEEDS[next])
  }

  return (
    <div className={className}>
      <div
        className="group/marquee overflow-hidden motion-safe:mask-x-from-90% motion-reduce:mx-auto motion-reduce:max-w-[1280px] motion-reduce:px-6 md:motion-reduce:px-14"
      >
        {/* motion blur; sharp at x1 and while paused */}
        <div
          data-smear
          className="origin-left blur-(--smear) group-hover/marquee:blur-none motion-safe:transition-[filter] motion-safe:duration-300"
          style={{ '--smear': `${smear / SQUEEZE}px`, transform: smear ? `scaleX(${SQUEEZE})` : undefined } as CSSProperties}
        >
          <div className="origin-left" style={{ transform: smear ? `scaleX(${1 / SQUEEZE})` : undefined }}>
            <div
              ref={track}
              data-marquee-track
              className="flex w-max group-hover/marquee:paused motion-safe:animate-[marquee_linear_infinite] motion-reduce:w-auto"
              style={{ animationDuration: `${items.length * PACE}s` }}
            >
              {Array.from({ length: COPIES }, (_, c) => (
                <ul
                  key={c}
                  aria-label={c === 0 ? label : undefined}
                  aria-hidden={c > 0 || undefined}
                  // trailing padding = the gap, so every copy is equally wide
                  className={cn('flex shrink-0 gap-2.5 pr-2.5 motion-reduce:shrink motion-reduce:flex-wrap', c > 0 && 'motion-reduce:hidden')}
                >
                  {items.map((s) => (
                    <li key={s} className="shrink-0">
                      <Pill>{s}</Pill>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-2 flex w-full max-w-[1280px] justify-end px-6 md:px-14">
        <button
          type="button"
          aria-label={`Scroll speed ${name}`}
          onClick={nextSpeed}
          className="-mr-2 cursor-pointer rounded-md px-2 py-1 text-body-sm text-fill-2 tabular-nums motion-safe:transition-colors motion-reduce:hidden hover:text-muted-2 focus-visible:ring-2 focus-visible:ring-blue focus-visible:outline-none"
        >
          {name}
        </button>
      </div>
    </div>
  )
}
