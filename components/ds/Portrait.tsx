import Image from 'next/image'
import { cn } from '@/lib/utils'

interface PortraitProps {
  src: string | null
  alt: string
  /** shown on the placeholder until a photo is set */
  initials?: string
  className?: string
}

export function Portrait({ src, alt, initials, className }: PortraitProps) {
  const shape = cn('relative aspect-[4/5] overflow-hidden rounded-tile', className)
  if (!src) {
    return (
      <div role="img" aria-label={alt} className={cn(shape, 'flex items-center justify-center bg-surface')}>
        <span aria-hidden="true" className="text-[8rem] leading-none font-semibold tracking-[-0.04em] text-[#d2d2d7]">
          {initials}
        </span>
      </div>
    )
  }
  return (
    <div className={shape}>
      <Image src={src} alt={alt} fill sizes="(min-width: 768px) 25vw, 100vw" className="object-cover" priority />
    </div>
  )
}
