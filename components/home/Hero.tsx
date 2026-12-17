import { MapPin } from 'lucide-react'
import type { Person } from '@/content/types'
import { DotPortrait, Grid } from '@/components/ds'

function splitName(name: string): [string, string] {
  const words = name.split(' ')
  if (words.length <= 2) return [words[0] ?? '', words.slice(1).join(' ')]
  return [words.slice(0, -2).join(' '), words.slice(-2).join(' ')]
}

export function Hero({ person }: { person: Person }) {
  const [line1, line2] = splitName(person.name)
  return (
    <Grid as="section" className="min-h-[90svh] content-center items-center gap-y-12 py-12">
      <DotPortrait src={person.portrait} alt={`Portrait of ${person.name}`} initials={person.shortName[0]} className="w-2/3 md:col-span-4 md:col-start-2 md:w-full" />
      <div className="md:col-span-6 md:col-start-7">
        <p className="flex flex-wrap items-center gap-x-6 gap-y-2 text-body font-semibold text-muted-2 md:text-eyebrow">
          <span className="inline-flex items-center gap-2.5">
            {person.available && (
              <>
                <span data-live aria-hidden="true" className="size-2 rounded-full bg-live motion-safe:animate-pulse" />
                <span className="sr-only">Available for work,</span>
              </>
            )}
            <span>{person.role}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin aria-hidden="true" className="size-[1em] text-pin" strokeWidth={2.25} />
            <span>{person.openTo}</span>
          </span>
        </p>
        <h1 className="mt-5 text-hero-sm font-semibold text-balance md:text-hero">
          {line1}
          <br />
          {line2}
        </h1>
        <p className="mt-6 text-intro text-muted-2 md:text-subhead">{person.oneLiner}</p>
      </div>
    </Grid>
  )
}
