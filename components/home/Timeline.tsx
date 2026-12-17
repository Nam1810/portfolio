import Image from 'next/image'
import type { CSSProperties } from 'react'
import type { Experience } from '@/content/types'
import { computeTimeline, type TimelineItem } from '@/lib/timeline'
import { Grid } from '@/components/ds'

function Mark({ item }: { item: TimelineItem }) {
  if (item.logo) {
    return <Image src={item.logo} alt="" width={40} height={40} className="size-10 rounded-xl object-contain" />
  }
  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-xl text-body font-semibold text-paper"
      style={{ background: item.accent }}
    >
      {item.shortName[0]}
    </span>
  )
}

function labelStyle(item: TimelineItem): CSSProperties {
  return item.labelAlign === 'end'
    ? { right: `${Math.max(0, 100 - item.leftPct - item.widthPct)}%` }
    : { left: `${item.leftPct}%` }
}

/** Desktop: one horizontal track, bars placed by date. Mobile: one row per job (mini Gantt). */
export function Timeline({ experience, now }: { experience: Experience[]; now: Date }) {
  const { startYear, items } = computeTimeline(experience, now)
  return (
    <Grid as="section" className="pb-20 md:pb-28">
      <div className="md:col-span-12">
        <h2 className="mb-7 text-eyebrow font-semibold">{startYear} → Now</h2>
        <ol className="relative flex flex-col gap-7 md:block md:h-[96px]">
          {items.map((item) => (
            <li key={item.shortName} className="relative md:absolute md:inset-x-0 md:top-0">
              <div className="relative h-2 rounded-full bg-surface md:bg-transparent">
                <div
                  data-timeline-bar={item.shortName}
                  className="absolute inset-y-0 rounded-full"
                  style={{ left: `${item.leftPct}%`, width: `${item.widthPct}%`, background: item.accent }}
                />
              </div>
              <div
                className={`mt-3 flex items-center gap-3 md:absolute md:top-5 md:mt-0 ${item.labelAlign === 'end' ? 'md:flex-row-reverse md:text-right [&_p]:md:justify-end' : ''}`}
                style={labelStyle(item)}
              >
                <Mark item={item} />
                <div>
                  <p className="text-body font-semibold whitespace-nowrap">{item.shortName}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-body-sm whitespace-nowrap text-muted tabular-nums">
                    {item.current ? (
                      <>
                        <span data-live aria-hidden="true" className="size-1.5 rounded-full bg-live" />
                        <span className="sr-only">Current role, </span>
                      </>
                    ) : null}
                    {item.yearsLabel}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Grid>
  )
}
