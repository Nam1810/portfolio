'use client'

import { ChevronDown } from 'lucide-react'
import Image from 'next/image'
import { useId, useState } from 'react'
import { cn } from '@/lib/utils'

export interface TimelineStop {
  title: string
  subtitle: string
  dates: string
  logo?: string
  /** still running: live green dot */
  current?: boolean
  /** short points behind the dropdown button; none → no button */
  details?: string[]
}

const COLUMNS = 'grid grid-cols-[3rem_1fr] gap-x-5 pl-8 md:grid-cols-12 md:gap-x-6 md:pl-10'
const LINE = 'absolute left-1 w-0.5 bg-fill'

function Stop({ stop, first, last }: { stop: TimelineStop; first: boolean; last: boolean }) {
  const { title, subtitle, dates, logo, current, details } = stop
  const [open, setOpen] = useState(false)
  const id = useId()
  const hasDetails = !!details?.length

  return (
    <li>
      {/* the dot stays level with this row, open or not */}
      <div className={cn('group/stop relative items-center', COLUMNS)}>
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-2.5">
          {!first && <span data-line="up" className={cn(LINE, 'top-0 bottom-1/2')} />}
          {!last && <span data-line="down" className={cn(LINE, 'top-1/2 bottom-0')} />}
          <span data-dot className={cn('absolute top-1/2 left-0 size-2.5 -translate-y-1/2 rounded-full', current ? 'bg-live' : 'bg-muted')} />
        </span>
        <div className="col-start-2 text-body-sm text-muted tabular-nums md:col-span-3 md:col-start-1 md:text-body">
          {current && <span className="sr-only">Current role</span>}
          <p>{dates}</p>
        </div>
        <div className="col-start-1 row-span-2 row-start-1 size-12 md:col-start-4 md:row-span-1">
          {logo && <Image data-logo src={logo} alt="" width={48} height={48} className="size-12 rounded-xl bg-paper object-contain p-1.5 shadow-card" />}
        </div>
        <div className="col-start-2 flex items-center justify-between gap-4 md:col-span-8 md:col-start-5 md:row-start-1">
          <div>
            <p className="text-body font-semibold">{title}</p>
            <p className="mt-0.5 text-body-sm text-muted">{subtitle}</p>
          </div>
          {hasDetails && (
            // the whole row is the click area
            <button
              type="button"
              aria-label={`More about ${title}`}
              aria-expanded={open}
              aria-controls={id}
              onClick={() => setOpen(!open)}
              className="flex size-9 shrink-0 cursor-pointer items-center justify-end rounded-md text-muted group-hover/stop:text-ink after:absolute after:inset-0 focus-visible:ring-2 focus-visible:ring-blue focus-visible:outline-none motion-safe:transition-colors"
            >
              <ChevronDown aria-hidden="true" className={cn('size-4 motion-safe:transition-transform motion-safe:duration-300', open && 'rotate-180')} />
            </button>
          )}
        </div>
      </div>

      <div className="relative">
        {/* the line goes on past the details and the list's gap (gap-10 md:gap-12) to the next row */}
        {!last && <span aria-hidden="true" className={cn(LINE, 'top-0 -bottom-10 md:-bottom-12')} />}
        {hasDetails && (
          <div
            id={id}
            inert={!open}
            className={cn(
              'grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-300 motion-safe:ease-out',
              open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
            )}
          >
            <div className="min-h-0 overflow-hidden">
              <div className={COLUMNS}>
                <ul className="col-start-2 flex max-w-[36rem] flex-col gap-3 pt-5 text-body text-muted-2 md:col-span-7 md:col-start-5">
                  {details.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </li>
  )
}

/** Vertical timeline, one row per stop: dot · dates · logo · title + subtitle · dropdown for details. */
export function TimelineList({ label, stops }: { label: string; stops: TimelineStop[] }) {
  return (
    <ol aria-label={label} className="flex flex-col gap-10 md:col-span-12 md:gap-12">
      {stops.map((stop, i) => (
        <Stop key={`${stop.title} ${stop.dates}`} stop={stop} first={i === 0} last={i === stops.length - 1} />
      ))}
    </ol>
  )
}
