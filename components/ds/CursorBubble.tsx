'use client'

import { HandPointingIcon } from '@phosphor-icons/react/dist/csr/HandPointing'
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { GAP, placeBubble, TAIL, type Place } from '@/lib/bubble'
import { cn } from '@/lib/utils'
import { ChatBubble } from './ChatBubble'

/**
 * Over a button inside, the mouse cursor becomes a small blue circle; 0.6s later a chat bubble pops out of it.
 * It sits above and right of the cursor, and slides to the other side / below when the window would cut it off.
 * Decorative: mouse only. Wrap it outside anything that tilts or spins, so the bubble stays upright.
 */
export function CursorBubble({ text, className, children }: { text: string; className?: string; children: ReactNode }) {
  const cursor = useRef<HTMLDivElement>(null)
  const bubble = useRef<HTMLSpanElement>(null)
  const [on, setOn] = useState(false)
  const [{ side, edge }, setPlace] = useState<Place>({ side: 'right', edge: 'top' })

  const at = useRef({ x: 0, y: 0 })

  const place = () => {
    const size = { w: bubble.current?.offsetWidth ?? 0, h: bubble.current?.offsetHeight ?? 0 }
    const next = placeBubble({ ...at.current, ...size, vw: document.documentElement.clientWidth || window.innerWidth })
    setPlace((p) => (p.side === next.side && p.edge === next.edge ? p : next))
  }

  // the text can change under a still cursor
  useEffect(() => {
    if (!bubble.current) return
    const ro = new ResizeObserver(place)
    ro.observe(bubble.current)
    return () => ro.disconnect()
  }, [])

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const over = e.pointerType === 'mouse' && (e.target as Element).closest('button') !== null
    setOn(over)
    if (!over || !cursor.current) return
    const r = e.currentTarget.getBoundingClientRect()
    cursor.current.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px)`
    at.current = { x: e.clientX, y: e.clientY }
    place()
  }

  return (
    <div className={cn('relative [&_button]:cursor-none', className)} onPointerMove={onPointerMove} onPointerLeave={() => setOn(false)}>
      {children}
      <div ref={cursor} data-cursor data-on={on} data-place={`${edge} ${side}`} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-10 size-0">
        <span
          className={cn(
            'absolute -top-2 -left-2 size-4 rounded-full bg-blue motion-safe:transition-[scale,opacity] motion-safe:duration-200',
            on ? 'scale-100 opacity-100' : 'scale-0 opacity-0',
          )}
        />
        {/* positioned by translate (own size in %), so a change of side slides; only showing waits 0.6s */}
        <span
          className="contents"
          style={
            {
              '--bx': side === 'right' ? `${-TAIL}px` : `calc(-100% + ${TAIL}px)`,
              '--by': edge === 'top' ? `calc(-100% - ${GAP}px)` : `${GAP}px`,
            } as CSSProperties
          }
        >
          <ChatBubble
            ref={bubble}
            tail={`${edge === 'top' ? 'bottom' : 'top'} ${side === 'right' ? 'left' : 'right'}`}
            className={cn(
              'top-0 left-0 translate-x-(--bx) translate-y-(--by)',
              on && 'visible scale-100 opacity-100 delay-[600ms,600ms,600ms,0ms]',
            )}
          >
            {text}
            {/* 28 of the icon's 256 units = 2px, half of it behind the fill → a 1px outline */}
            <HandPointingIcon
              weight="fill"
              strokeWidth={28}
              strokeLinejoin="round"
              className="paint-order-stroke -my-1 ml-1.5 inline-block size-[18px] -rotate-15 overflow-visible stroke-black align-middle"
            />
          </ChatBubble>
        </span>
      </div>
    </div>
  )
}
