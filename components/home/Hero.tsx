import { MapPinIcon } from '@heroicons/react/20/solid'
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
    <div className="relative">
      {/* starts behind the 52px nav, so the translucent bar shows no seam */}
      <div data-hero-glow aria-hidden="true" className="hero-glow pointer-events-none absolute inset-x-0 -top-13 bottom-0" />
      <Grid as="section" className="relative min-h-[88svh] content-center items-center gap-y-12 py-12">
        <DotPortrait src={person.portrait} alt={`Portrait of ${person.name}`} initials={person.shortName[0]} className="w-2/3 md:col-span-4 md:col-start-2 md:w-full" />
        <div className="md:col-span-6 md:col-start-7">
          <p data-eyebrow className="flex flex-wrap items-center gap-x-5 gap-y-2 text-body text-muted-2">
            <span className="inline-flex items-center gap-2">
              {person.available && (
                <>
                  <span aria-hidden="true" className="relative flex size-2.5">
                    <span data-live-ping className="absolute inline-flex size-full rounded-full bg-live opacity-75 motion-safe:animate-ping" />
                    <span data-live className="relative inline-flex size-2.5 rounded-full bg-live" />
                  </span>
                  <span className="sr-only">Available for work,</span>
                </>
              )}
              <span>{person.role}</span>
            </span>
            {/* 14px box draws a ~10px wide pin: same visible width and text gap as the 10px dot */}
            <span className="inline-flex items-center gap-1.5">
              <MapPinIcon data-pin aria-hidden="true" className="size-3.5 text-pin" />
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
    </div>
  )
}
