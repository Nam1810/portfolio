import type { ReactNode, Ref } from 'react'
import { cn } from '@/lib/utils'

interface ChatBubbleProps {
  ref?: Ref<HTMLSpanElement>
  id?: string
  role?: string
  lang?: string
  /** corner the tail sits at; the bubble springs out of it */
  tail?: 'bottom right' | 'bottom left' | 'top right' | 'top left'
  /** position + when to show: add `visible scale-100 opacity-100` (or their peer-/group- variants) */
  className?: string
  children: ReactNode
}

const ORIGIN = {
  'bottom right': 'origin-bottom-right',
  'bottom left': 'origin-bottom-left',
  'top right': 'origin-top-right',
  'top left': 'origin-top-left',
}

/** Blue chat bubble. Hidden by default. */
export function ChatBubble({ ref, id, role, lang = 'vi', tail = 'bottom right', className, children }: ChatBubbleProps) {
  return (
    <span
      ref={ref}
      id={id}
      role={role}
      lang={lang}
      className={cn(
        'pointer-events-none invisible absolute scale-75 rounded-2xl bg-blue px-3.5 py-2 text-body-sm whitespace-nowrap text-paper opacity-0 motion-safe:transition-[scale,opacity,visibility,translate] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.34,1.56,0.64,1)]',
        ORIGIN[tail],
        className,
      )}
    >
      {children}
      {/* tail (rotated square); `left` on both sides so it can slide across */}
      <span
        aria-hidden="true"
        className={cn(
          'absolute size-2.5 rotate-45 rounded-[2px] bg-blue motion-safe:transition-[left] motion-safe:duration-300',
          tail.endsWith('left') ? 'left-4' : 'left-[calc(100%-26px)]',
          tail.startsWith('top') ? '-top-1' : '-bottom-1',
        )}
      />
    </span>
  )
}
