import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface TileProps {
  tone?: 'light' | 'dark'
  className?: string
  children?: ReactNode
}

export function Tile({ tone = 'light', className, children }: TileProps) {
  return (
    <div
      className={cn(
        'rounded-tile p-6',
        tone === 'dark' ? 'bg-black text-surface' : 'bg-surface text-ink',
        className,
      )}
    >
      {children}
    </div>
  )
}
