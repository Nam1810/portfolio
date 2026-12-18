import Image from 'next/image'
import * as Flags from 'country-flag-icons/react/3x2'
import type { Profile } from '@/content/types'
import { Button, Grid, Marquee, Meter, Section } from '@/components/ds'
import type { PhotoFit } from '@/lib/photo'
import { AboutPhoto } from './AboutPhoto'

function Flag({ code }: { code?: string }) {
  const Icon = code ? Flags[code as keyof typeof Flags] : undefined
  if (!Icon) return null
  return <Icon data-flag aria-hidden="true" className="h-[18px] w-auto rounded-[3px]" />
}

/** Dot at the middle of its row, with the line to the rows above and below (it crosses the list's gap: gap-10 md:gap-12). */
function TimelineMark({ first, last }: { first: boolean; last: boolean }) {
  return (
    <span aria-hidden="true" className="absolute inset-y-0 left-0 w-2.5">
      {!first && <span data-line="up" className="absolute top-0 bottom-1/2 left-1 w-0.5 bg-fill" />}
      {!last && <span data-line="down" className="absolute top-1/2 -bottom-10 left-1 w-0.5 bg-fill md:-bottom-12" />}
      <span data-dot className="absolute top-1/2 left-0 size-2.5 -translate-y-1/2 rounded-full bg-fill-2" />
    </span>
  )
}

export function AboutView({ profile, photoFit }: { profile: Profile; photoFit?: PhotoFit }) {
  const { person, skills, softSkills, languages, education } = profile
  return (
    <>
      <Grid as="section" className="items-center gap-y-12 pt-12 pb-24 md:pt-20 md:pb-28">
        <div className="md:col-span-7">
          <h1 className="text-eyebrow font-semibold md:text-subhead">Hi, I’m {person.shortName}</h1>
          <p className="mt-3 max-w-[34rem] text-body text-muted-2">{person.bio}</p>
        </div>
        <AboutPhoto person={person} fit={photoFit} className="w-3/4 md:col-span-4 md:col-start-9 md:-ml-[12%] md:w-[112%]" />
      </Grid>

      <Marquee label="Skills and tools" items={[...skills, ...softSkills]} className="mb-20 md:mb-28" />

      <Section label="Languages">
        <ul className="grid grid-cols-1 gap-10 md:col-span-12 md:grid-cols-3 md:gap-6">
          {languages.map((l) => (
            <li key={l.name}>
              <div className="flex items-center gap-3">
                <Flag code={l.flag} />
                <p className="text-body font-semibold">{l.name}</p>
              </div>
              <div className="mt-3">
                <Meter value={l.level} label={l.name} />
              </div>
              <p className="mt-2 text-body-sm text-muted">{l.levelLabel}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section label="Education">
        <ol aria-label="Education" className="flex flex-col gap-10 md:col-span-12 md:gap-12">
          {education.map((e, i) => (
            <li key={e.title} className="relative grid grid-cols-[3rem_1fr] items-center gap-x-5 pl-8 md:grid-cols-12 md:gap-x-6 md:pl-10">
              <TimelineMark first={i === 0} last={i === education.length - 1} />
              <p className="col-start-2 text-body-sm text-muted tabular-nums md:col-span-3 md:col-start-1 md:text-body">{e.dates}</p>
              <div className="col-start-1 row-span-2 row-start-1 size-12 md:col-start-4 md:row-span-1">
                {e.logo && (
                  <Image data-edu-logo src={e.logo} alt="" width={48} height={48} className="size-12 rounded-xl bg-paper object-contain p-1.5 shadow-card" />
                )}
              </div>
              <div className="col-start-2 md:col-span-8 md:col-start-5 md:row-start-1">
                <p className="text-body font-semibold">{e.title}</p>
                <p className="mt-0.5 text-body-sm text-muted">{e.subtitle}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section>
        <div className="flex flex-wrap gap-3 md:col-span-12">
          <Button href={person.cvUrl}>Download CV</Button>
          <Button href={`mailto:${person.email}`} variant="secondary">
            Email
          </Button>
          <Button href={person.linkedin} variant="secondary">
            LinkedIn
          </Button>
        </div>
      </Section>
    </>
  )
}
