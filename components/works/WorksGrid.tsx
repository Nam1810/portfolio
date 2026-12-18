'use client'

import Link from 'next/link'
import { useState, type CSSProperties, type PointerEvent } from 'react'
import type { Work } from '@/content/types'
import { Cover } from '@/components/ds'
import { cn } from '@/lib/utils'
import { grow, randomAxis, START, tileAt } from '@/lib/tiles'

const PER_BOARD = 3
/** px between tiles */
const GAP_X = 24
const GAP_Y = 40

/** moved: new value each time the card changes place → title hides during the move, then fades in */
function Card({ work, moved }: { work: Work; moved?: string }) {
  return (
    <Link
      href={`/works/${work.slug}`}
      className="flex h-full flex-col rounded-tile motion-safe:transition-transform motion-safe:duration-100 motion-safe:ease-out motion-safe:active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-4 focus-visible:outline-none"
    >
      <Cover
        image={work.cover}
        alt={`${work.title} cover`}
        fallback={work.coverFallback}
        className="h-56 md:h-auto md:min-h-0 md:flex-1"
      />
      <div
        key={moved}
        className={cn(
          'mt-4 flex items-baseline justify-between gap-4',
          moved && 'motion-safe:animate-in motion-safe:fade-in motion-safe:fill-mode-both motion-safe:delay-400 motion-safe:duration-300',
        )}
      >
        <h2 className="text-eyebrow font-semibold lg:truncate">{work.title}</h2>
        <span className="shrink-0 text-body-sm text-muted">{work.tag}</span>
      </div>
    </Link>
  )
}

const start = (far: boolean, gap: number) => (far ? `calc(50% + ${gap / 2}px)` : '0%')
const length = (span: number, gap: number) => (span === 2 ? '100%' : `calc(50% - ${gap / 2}px)`)

/**
 * 3 cards on a 2×2 board, one always 2 tiles big. Hover (or keyboard focus) grows a card over a neighbouring
 * tile, sideways or up/down at random. Phones: plain stack. Touch / reduced motion: board stays still.
 */
function Board({ works }: { works: Work[] }) {
  const [layout, setLayout] = useState(START)
  const [top, setTop] = useState(0)

  const expand = (i: number) => {
    if (layout[i].length === 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setLayout(grow(layout, i, randomAxis()))
    setTop(i)
  }
  // Decide by where the cards are heading, not by what is mid-flight under the cursor: no flicker.
  const onPointerMove = (e: PointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    const tile = tileAt(e.clientX - r.left, e.clientY - r.top, r.width, r.height)
    expand(layout.findIndex((t) => t.includes(tile)))
  }

  return (
    <ul onPointerMove={onPointerMove} className="relative flex flex-col gap-y-14 md:block md:h-[47.5rem]">
      {works.map((work, i) => {
        const tiles = layout[i]
        const w = tiles.some((t) => tiles.includes(t ^ 1)) ? 2 : 1
        const h = tiles.some((t) => tiles.includes(t ^ 2)) ? 2 : 1
        const box = {
          '--x': start(tiles[0] % 2 === 1, GAP_X),
          '--y': start(tiles[0] > 1, GAP_Y),
          '--w': length(w, GAP_X),
          '--h': length(h, GAP_Y),
          zIndex: i === top ? 1 : 0,
        } as CSSProperties
        return (
          <li
            key={work.slug}
            data-w={w}
            data-h={h}
            style={box}
            onFocus={(e) => {
              if (e.target.matches(':focus-visible')) expand(i)
            }}
            className="md:absolute md:top-(--y) md:left-(--x) md:h-(--h) md:w-(--w) motion-safe:transition-[left,top,width,height] motion-safe:duration-700 motion-safe:ease-[cubic-bezier(0.2,0.8,0.2,1)]"
          >
            <Card work={work} moved={tiles === START[i] ? undefined : tiles.join()} />
          </li>
        )
      })}
    </ul>
  )
}

/** Works in boards of 3; 1 or 2 leftovers sit in a plain row. Title + tag only. */
export function WorksGrid({ works }: { works: Work[] }) {
  const boards = Array.from({ length: Math.ceil(works.length / PER_BOARD) }, (_, i) =>
    works.slice(i * PER_BOARD, (i + 1) * PER_BOARD),
  )
  return (
    <div className="flex flex-col gap-y-14 md:col-span-12 md:gap-y-10">
      {boards.map((b) =>
        b.length === PER_BOARD ? (
          <Board key={b[0].slug} works={b} />
        ) : (
          <ul key={b[0].slug} className="grid grid-cols-1 gap-x-6 gap-y-14 md:auto-rows-[22.5rem] md:grid-cols-2">
            {b.map((work) => (
              <li key={work.slug}>
                <Card work={work} />
              </li>
            ))}
          </ul>
        ),
      )}
    </div>
  )
}
