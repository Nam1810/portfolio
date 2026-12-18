import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ChatBubbleProps {
  id?: string
  role?: string
  /** position + when to show: add `visible scale-100 opacity-100` (or their peer-/group- variants) */
  className?: string
  children: ReactNode
}

/** Blue chat bubble, tail bottom right. Hidden by default; springs out of its tail when shown. */
export function ChatBubble({ id, role, className, children }: ChatBubbleProps) {
  return (
    <span
      id={id}
      role={role}
      lang="vi"
      className={cn(
        'pointer-events-none invisible absolute origin-bottom-right scale-75 rounded-2xl bg-blue px-3.5 py-2 text-body-sm whitespace-nowrap text-paper opacity-0 motion-safe:transition-[scale,opacity,visibility] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.34,1.56,0.64,1)]',
        className,
      )}
    >
      {children}
      {/* tail (rotated square) */}
      <span aria-hidden="true" className="absolute right-4 -bottom-1 size-2.5 rotate-45 rounded-[2px] bg-blue" />
    </span>
  )
}
