'use client'

import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { ChatBubble } from './ChatBubble'

/**
 * Over a button inside, the mouse cursor becomes a small blue circle; 0.6s later a chat bubble pops out of it.
 * Decorative: mouse only. Wrap it outside anything that tilts or spins, so the bubble stays upright.
 */
export function CursorBubble({ text, className, children }: { text: string; className?: string; children: ReactNode }) {
  const cursor = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const over = e.pointerType === 'mouse' && (e.target as Element).closest('button') !== null
    setOn(over)
    if (!over || !cursor.current) return
    const r = e.currentTarget.getBoundingClientRect()
    cursor.current.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px)`
  }

  return (
    <div className={cn('relative [&_button]:cursor-none', className)} onPointerMove={onPointerMove} onPointerLeave={() => setOn(false)}>
      {children}
      <div ref={cursor} data-cursor data-on={on} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-10 size-0">
        <span
          className={cn(
            'absolute -top-2 -left-2 size-4 rounded-full bg-blue motion-safe:transition-[scale,opacity] motion-safe:duration-200',
            on ? 'scale-100 opacity-100' : 'scale-0 opacity-0',
          )}
        />
        {/* tail tip sits just above the circle */}
        <ChatBubble className={cn('-right-5 bottom-4', on && 'visible scale-100 opacity-100 delay-600')}>{text}</ChatBubble>
      </div>
    </div>
  )
}
