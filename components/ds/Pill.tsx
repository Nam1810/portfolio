import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'

import { cn } from '@/lib/utils'

export function Pill({ children, size = 'md' }: { children: ReactNode; size?: 'md' | 'lg' }) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        'h-auto rounded-full border-0 bg-surface font-normal whitespace-nowrap text-ink',
        size === 'lg' ? 'px-3.5 py-2 text-body-sm md:px-5 md:py-3 md:text-body' : 'px-3.5 py-2 text-body-sm',
      )}
    >
      {children}
    </Badge>
  )
}
