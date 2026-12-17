import type { Person } from '@/content/types'
import { DotPortrait, Grid } from '@/components/ds'

function splitName(name: string): [string, string] {
  const words = name.split(' ')
  if (words.length <= 2) return [words[0] ?? '', words.slice(1).join(' ')]
  return [words.slice(0, -2).join(' '), words.slice(-2).join(' ')]
}

export function Hero({ person }: { person: Person }) {
  const city = person.location.split(',')[0].trim()
  const [line1, line2] = splitName(person.name)
  return (
    <Grid as="section" className="items-center gap-y-12 pt-12 pb-24 md:pt-20 md:pb-36">
      <DotPortrait src={person.portrait} alt={`Portrait of ${person.name}`} initials={person.shortName[0]} className="w-2/3 md:col-span-4 md:col-start-2 md:w-full" />
      <div className="md:col-span-6 md:col-start-7">
        <p className="text-body font-semibold text-muted-2 md:text-eyebrow">
          {person.role} · {city}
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
