'use client'

import Image from 'next/image'
import { useState } from 'react'
import { opaqueBounds } from '@/lib/dither'
import { roundedPhotoClip } from '@/lib/photo'
import { cn } from '@/lib/utils'

interface PortraitProps {
  src: string | null
  alt: string
  /** shown on the placeholder until a photo is set */
  initials?: string
  className?: string
}

/** px: plenty to find the edges of a cut-out */
const SAMPLE = 200

function clipFor(img: HTMLImageElement): string | undefined {
  const w = SAMPLE
  const h = Math.round((SAMPLE * img.naturalHeight) / img.naturalWidth)
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const ctx = cv.getContext('2d')
  if (!ctx || !h) return
  ctx.drawImage(img, 0, 0, w, h)
  const data = ctx.getImageData(0, 0, w, h).data
  const b = opaqueBounds(Float32Array.from({ length: w * h }, (_, i) => data[i * 4 + 3] / 255), w, h)
  return b ? roundedPhotoClip(b, w, h) : undefined
}

/** Photo or cut-out at its own proportions, bottom corners rounded on the visible area (same shape as DotPortrait). */
export function Portrait({ src, alt, initials, className }: PortraitProps) {
  const [fit, setFit] = useState<{ ratio: number; clip?: string }>()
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
    <div className={cn('relative flex aspect-[4/5] items-center', className)}>
      <div className="relative w-full" style={{ aspectRatio: fit?.ratio ?? 4 / 5, clipPath: fit?.clip }}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 768px) 33vw, 67vw"
          className="object-contain"
          priority
          onLoad={(e) => {
            const img = e.currentTarget
            setFit({ ratio: img.naturalWidth / img.naturalHeight, clip: clipFor(img) })
          }}
        />
        {/* light from <Tilt>; invisible outside one */}
        <div data-glare aria-hidden="true" className="photo-glare pointer-events-none absolute inset-0" style={{ maskImage: `url("${src}")` }} />
      </div>
    </div>
  )
}
