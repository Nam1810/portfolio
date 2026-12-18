'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import type { PhotoFit } from '@/lib/photo'
import { ARRIVE_MS, SPIN_MS, spinFrames } from '@/lib/spin'
import { cn } from '@/lib/utils'

interface PortraitProps {
  src: string | null
  alt: string
  /** shown on the placeholder until a photo is set */
  initials?: string
  /** picture on the other side: click spins the photo over like a coin */
  back?: { src: string; alt: string } | null
  /** called once a side has come round: true = back */
  onArrive?: (back: boolean) => void
  /** from measurePhoto(), on the server: without it the photo is treated as a full 4:5 picture */
  fit?: PhotoFit
  className?: string
}

/** both sides of a photo that flips */
const CARD = 'absolute inset-0 rounded-tile bg-paper shadow-card'

/**
 * Photo or cut-out at its own proportions, bottom corners rounded on the visible area (same shape as DotPortrait).
 * With `back`: a white card on the other side, flipped by a coin-like spin (reduced motion: turns over at once).
 */
export function Portrait({ src, alt, initials, back, onArrive, fit, className }: PortraitProps) {
  const [flipped, setFlipped] = useState(false)
  const coin = useRef<HTMLDivElement>(null)
  const spinning = useRef(false)

  const flip = () => {
    if (spinning.current) return
    const toBack = !flipped
    setFlipped(toBack)
    const el = coin.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onArrive?.(toBack)
      return
    }
    spinning.current = true
    el.animate(spinFrames(toBack ? 0 : 180), SPIN_MS)
    window.setTimeout(() => onArrive?.(toBack), ARRIVE_MS)
    window.setTimeout(() => {
      spinning.current = false
    }, SPIN_MS)
  }

  const shape = cn('relative aspect-[4/5] overflow-hidden rounded-tile', className)
  if (!src) {
    return (
      <div role="img" aria-label={alt} className={cn(shape, 'flex items-center justify-center bg-surface')}>
        <span aria-hidden="true" className="text-hero font-semibold text-fill-2">
          {initials}
        </span>
      </div>
    )
  }
  return (
    <div className={cn('relative flex aspect-[4/5] items-center transform-3d', className)}>
      <div className="relative w-full transform-3d" style={{ aspectRatio: fit?.ratio ?? 4 / 5 }}>
        <div
          ref={coin}
          className="pointer-events-none absolute inset-0 transform-3d"
          style={{ rotate: flipped ? 'y 180deg' : undefined, transformOrigin: fit?.axis }}
        >
          <div aria-hidden={flipped} className="absolute inset-0 backface-hidden">
            {back && <div data-photo-card className={CARD} style={fit?.card} />}
            {/* the clip sits inside the face: on the face itself it would flatten the 3D */}
            <div className="relative size-full" style={{ clipPath: fit?.clip }}>
              <Image
                src={src}
                alt={alt}
                fill
                sizes="(min-width: 768px) 33vw, 67vw"
                className="object-contain"
                priority
              />
              {/* light from <Tilt>; invisible outside one */}
              <div data-glare aria-hidden="true" className="photo-glare pointer-events-none absolute inset-0" style={{ maskImage: `url("${src}")` }} />
            </div>
          </div>
          {back && (
            <div data-photo-card aria-hidden={!flipped} className={cn(CARD, 'rotate-y-180 backface-hidden')} style={fit?.card}>
              <div className="relative size-full overflow-hidden rounded-[inherit]">
                <Image src={back.src} alt={back.alt} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-contain p-4" loading="eager" />
                <div aria-hidden="true" className="photo-glare pointer-events-none absolute inset-0" />
              </div>
            </div>
          )}
        </div>
        <div data-tilt-area aria-hidden="true" className="pointer-events-none absolute inset-0" style={back ? fit?.card : fit?.area} />
        {/* 1px forward: level with the photo's box, the browser may pick the box instead while it tilts */}
        {back && (
          <button
            type="button"
            aria-label="Flip the photo"
            aria-pressed={flipped}
            onClick={flip}
            className="absolute inset-0 translate-z-px cursor-pointer rounded-tile focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-4 focus-visible:outline-none"
            style={fit?.card}
          />
        )}
      </div>
    </div>
  )
}
