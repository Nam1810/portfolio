import Image from 'next/image'
import { cn } from '@/lib/utils'

interface CoverProps {
  image?: string
  alt: string
  fallback: { text: string; color: string }
  className?: string
}

/** Relative luminance check so fallback text stays readable on light or dark colors. */
function isLight(hex: string) {
  const n = parseInt(hex.replace('#', ''), 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return 0.299 * r + 0.587 * g + 0.114 * b > 160
}

export function Cover({ image, alt, fallback, className }: CoverProps) {
  if (image) {
    return (
      <div className={cn('relative overflow-hidden rounded-tile bg-surface', className)}>
        <Image src={image} alt={alt} fill sizes="(min-width: 768px) 100vw, 100vw" className="object-cover" />
      </div>
    )
  }
  return (
    <div
      role="img"
      aria-label={alt}
      className={cn('relative overflow-hidden rounded-tile', className)}
      style={{ background: `linear-gradient(140deg, ${fallback.color}, color-mix(in oklch, ${fallback.color}, black 6%))` }}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute bottom-5 left-7 text-5xl font-semibold tracking-[-0.04em] md:text-7xl',
          isLight(fallback.color) ? 'text-ink' : 'text-paper',
        )}
      >
        {fallback.text}
      </span>
    </div>
  )
}
