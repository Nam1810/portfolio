import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'

export function Pill({ children }: { children: ReactNode }) {
  return (
    <Badge variant="secondary" className="h-auto rounded-full border-0 bg-surface px-3.5 py-2 text-[13px] font-normal text-ink">
      {children}
    </Badge>
  )
}
