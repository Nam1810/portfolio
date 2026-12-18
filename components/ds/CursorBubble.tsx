'use client'

import { HandPointingIcon } from '@phosphor-icons/react/dist/csr/HandPointing'
import { HandWavingIcon } from '@phosphor-icons/react/dist/csr/HandWaving'
import { useEffect, useEffectEvent, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { GAP, placeBubble, TAIL, TAP_MS, type Place } from '@/lib/bubble'
import { cn } from '@/lib/utils'
import { ChatBubble } from './ChatBubble'

const ICONS = { point: HandPointingIcon, wave: HandWavingIcon }

interface CursorBubbleProps {
  text: string
  /** language of the text */
  lang?: string
  /** hand after the text */
  icon?: keyof typeof ICONS
  tap?: boolean
  /** touch screens have no hover: show it once by itself when scrolled to, so people know to tap */
  hint?: boolean
  className?: string
  children: ReactNode
}

/**
 * Over a button inside, the mouse cursor becomes a small blue circle; 0.6s later a chat bubble pops out of it.
 * It sits above and right of the cursor, and slides to the other side / below when the window would cut it off.
 * Decorative: mouse only, unless `tap` (finger or Enter on the button shows it for a moment). Wrap it outside anything that tilts or spins, so the bubble stays upright.
 */
export function CursorBubble({ text, lang, icon = 'point', tap = false, hint = false, className, children }: CursorBubbleProps) {
  const wrap = useRef<HTMLDivElement>(null)
  const cursor = useRef<HTMLDivElement>(null)
  const bubble = useRef<HTMLSpanElement>(null)
  const [on, setOn] = useState(false)
  const [tapped, setTapped] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pointer = useRef('')
  const Icon = ICONS[icon]
  const [{ side, edge }, setPlace] = useState<Place>({ side: 'right', edge: 'top' })

  const at = useRef({ x: 0, y: 0 })

  const place = () => {
    const size = { w: bubble.current?.offsetWidth ?? 0, h: bubble.current?.offsetHeight ?? 0 }
    const next = placeBubble({ ...at.current, ...size, vw: document.documentElement.clientWidth || window.innerWidth })
    setPlace((p) => (p.side === next.side && p.edge === next.edge ? p : next))
  }

  const moveTo = (wrap: Element, x: number, y: number) => {
    const r = wrap.getBoundingClientRect()
    cursor.current!.style.transform = `translate(${x - r.left}px, ${y - r.top}px)`
    at.current = { x, y }
    place()
  }

  const hide = () => {
    clearTimeout(timer.current)
    setOn(false)
    setTapped(false)
  }
  useEffect(() => () => clearTimeout(timer.current), [])

  const showBriefly = () => {
    setOn(true)
    setTapped(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(hide, TAP_MS)
  }

  const showOver = (button: Element) => {
    const r = button.getBoundingClientRect()
    moveTo(wrap.current!, r.left + r.width / 2, r.top)
    showBriefly()
  }

  const onSeen = useEffectEvent(() => {
    const button = wrap.current?.querySelector('button')
    if (button) showOver(button)
  })
  useEffect(() => {
    if (!hint || !wrap.current || !window.matchMedia?.('(hover: none)').matches) return
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        onSeen()
      },
      { threshold: 0.6, rootMargin: '-64px 0px -15% 0px' },
    )
    io.observe(wrap.current)
    return () => io.disconnect()
  }, [hint])

  // the text can change under a still cursor
  useEffect(() => {
    if (!bubble.current) return
    const ro = new ResizeObserver(place)
    ro.observe(bubble.current)
    return () => ro.disconnect()
  }, [])

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const over = e.pointerType === 'mouse' && (e.target as Element).closest('button') !== null
    if (!over) return hide()
    setOn(true)
    moveTo(e.currentTarget, e.clientX, e.clientY)
  }

  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const button = (e.target as Element).closest('button')
    const byKey = e.detail === 0
    if (!button || (!byKey && pointer.current === 'mouse')) return
    if (byKey) return showOver(button)
    moveTo(e.currentTarget, e.clientX, e.clientY)
    showBriefly()
  }

  return (
    <div
      ref={wrap}
      className={cn('relative [&_button]:cursor-none', className)}
      onPointerMove={onPointerMove}
      onPointerLeave={hide}
      onPointerDown={(e) => (pointer.current = e.pointerType)}
      onClick={tap ? onClick : undefined}
      onBlur={tap ? hide : undefined}
    >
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
            lang={lang}
            tail={`${edge === 'top' ? 'bottom' : 'top'} ${side === 'right' ? 'left' : 'right'}`}
            className={cn(
              'top-0 left-0 translate-x-(--bx) translate-y-(--by)',
              on && 'visible scale-100 opacity-100',
              on && !tapped && 'delay-[600ms,600ms,600ms,0ms]',
            )}
          >
            {text}
            {/* 28 of the icon's 256 units = 2px, half of it behind the fill → a 1px outline */}
            <Icon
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
