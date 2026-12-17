import type { ElementType, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface GridProps {
  as?: ElementType
  className?: string
  children: ReactNode
}

/** 12-col grid ≥ md, 1 col below; owns page side margins. */
export function Grid({ as: Tag = 'div', className, children }: GridProps) {
  return (
    <Tag className={cn('mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-x-6 px-6 md:grid-cols-12 md:px-14', className)}>
      {children}
    </Tag>
  )
}
