import Image from 'next/image'
import * as Flags from 'country-flag-icons/react/3x2'
import type { Profile } from '@/content/types'
import { Button, CursorBubble, Grid, Meter, Pill, Portrait, Section, Tile, Tilt } from '@/components/ds'

function Flag({ code }: { code?: string }) {
  const Icon = code ? Flags[code as keyof typeof Flags] : undefined
  if (!Icon) return null
  return <Icon data-flag aria-hidden="true" className="h-[18px] w-auto rounded-[3px]" />
}

export function AboutView({ profile }: { profile: Profile }) {
  const { person, skills, softSkills, languages, education } = profile
  const photo = (
    <Tilt>
      <Portrait src={person.portrait} alt={`Portrait of ${person.name}`} initials={person.shortName[0]} back={person.portraitBack} />
    </Tilt>
  )
  return (
    <>
      <Grid as="section" className="items-center gap-y-12 pt-12 pb-24 md:pt-20 md:pb-28">
        <div className="md:col-span-7">
          <p className="text-body font-semibold text-muted-2 md:text-eyebrow">About me</p>
          <h1 className="mt-4 text-headline-sm font-semibold md:text-headline">Hi, I’m {person.shortName}</h1>
          <p className="mt-6 max-w-[34rem] text-intro text-muted-2">{person.bio}</p>
        </div>
        {person.portraitBubble ? (
          <CursorBubble text={person.portraitBubble} className="w-2/3 md:col-span-4 md:col-start-9 md:w-full">
            {photo}
          </CursorBubble>
        ) : (
          <div className="w-2/3 md:col-span-4 md:col-start-9 md:w-full">{photo}</div>
        )}
      </Grid>

      <Section label="What I work with">
        <ul className="flex flex-wrap gap-2.5 md:col-span-12">
          {[...skills, ...softSkills].map((s) => (
            <li key={s}>
              <Pill>{s}</Pill>
            </li>
          ))}
        </ul>
      </Section>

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
        <ul className="grid grid-cols-1 gap-4 md:col-span-12 md:grid-cols-3 md:gap-6">
          {education.map((e) => (
            <li key={e.title}>
              <Tile className="flex flex-col gap-6">
                {e.logo && (
                  <Image data-edu-logo src={e.logo} alt="" width={40} height={40} className="size-10 rounded-xl bg-paper object-contain p-1" />
                )}
                <p className="text-body font-semibold">{e.title}</p>
                <p className="text-body-sm text-muted">
                  {e.subtitle} · {e.dates}
                </p>
              </Tile>
            </li>
          ))}
        </ul>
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
