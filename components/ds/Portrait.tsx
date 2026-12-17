import Image from 'next/image'
import { cn } from '@/lib/utils'

interface PortraitProps {
  src: string | null
  alt: string
  className?: string
}

export function Portrait({ src, alt, className }: PortraitProps) {
  const shape = cn('relative aspect-[4/5] overflow-hidden rounded-tile', className)
  if (!src) {
    return <div role="img" aria-label={alt} className={cn(shape, 'bg-gradient-to-br from-[#d1d1d6] to-[#8e8e93]')} />
  }
  return (
    <div className={shape}>
      <Image src={src} alt={alt} fill sizes="(min-width: 768px) 25vw, 100vw" className="object-cover" priority />
    </div>
  )
}
