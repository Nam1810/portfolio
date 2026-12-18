import Image from 'next/image'
import { cn } from '@/lib/utils'

export interface TimelineStop {
  title: string
  subtitle: string
  dates: string
  logo?: string
  /** still running: live green dot */
  current?: boolean
}

/** Dot at the middle of its row, with the line to the rows above and below (it crosses the list's gap: gap-10 md:gap-12). */
function Mark({ first, last, current }: { first: boolean; last: boolean; current?: boolean }) {
  return (
    <span aria-hidden="true" className="absolute inset-y-0 left-0 w-2.5">
      {!first && <span data-line="up" className="absolute top-0 bottom-1/2 left-1 w-0.5 bg-fill" />}
      {!last && <span data-line="down" className="absolute top-1/2 -bottom-10 left-1 w-0.5 bg-fill md:-bottom-12" />}
      <span data-dot className={cn('absolute top-1/2 left-0 size-2.5 -translate-y-1/2 rounded-full', current ? 'bg-live' : 'bg-muted')} />
    </span>
  )
}

/** Vertical timeline, one row per stop: dot · dates · logo · title + subtitle. */
export function TimelineList({ label, stops }: { label: string; stops: TimelineStop[] }) {
  return (
    <ol aria-label={label} className="flex flex-col gap-10 md:col-span-12 md:gap-12">
      {stops.map(({ title, subtitle, dates, logo, current }, i) => (
        <li key={`${title} ${dates}`} className="relative grid grid-cols-[3rem_1fr] items-center gap-x-5 pl-8 md:grid-cols-12 md:gap-x-6 md:pl-10">
          <Mark first={i === 0} last={i === stops.length - 1} current={current} />
          <div className="col-start-2 text-body-sm text-muted tabular-nums md:col-span-3 md:col-start-1 md:text-body">
            {current && <span className="sr-only">Current role</span>}
            <p>{dates}</p>
          </div>
          <div className="col-start-1 row-span-2 row-start-1 size-12 md:col-start-4 md:row-span-1">
            {logo && <Image data-logo src={logo} alt="" width={48} height={48} className="size-12 rounded-xl bg-paper object-contain p-1.5 shadow-card" />}
          </div>
          <div className="col-start-2 md:col-span-8 md:col-start-5 md:row-start-1">
            <p className="text-body font-semibold">{title}</p>
            <p className="mt-0.5 text-body-sm text-muted">{subtitle}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
