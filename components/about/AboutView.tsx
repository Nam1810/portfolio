import type { Profile } from '@/content/types'
import { Button, Grid, Meter, Pill, Portrait, Section, Tile } from '@/components/ds'

export function AboutView({ profile }: { profile: Profile }) {
  const { person, skills, softSkills, languages, education } = profile
  return (
    <>
      <Grid as="section" className="items-end gap-y-12 pt-12 pb-24 md:pt-20 md:pb-28">
        <div className="md:col-span-7">
          <p className="text-[15px] font-medium text-muted">About me</p>
          <h1 className="mt-4 text-display-sm font-bold md:text-title">Hi, I’m {person.shortName}.</h1>
          <p className="mt-6 max-w-[34rem] text-lede text-muted-2">{person.bio}</p>
        </div>
        <Portrait src={person.portrait} alt={`Portrait of ${person.name}`} className="w-2/3 md:col-span-4 md:col-start-9 md:w-full" />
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
              <span className="text-4xl" aria-hidden="true">
                {l.flag}
              </span>
              <p className="mt-3 text-[17px] font-semibold">{l.name}</p>
              <div className="mt-3">
                <Meter value={l.level} label={l.name} />
              </div>
              <p className="mt-2 text-[13px] text-muted">{l.levelLabel}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section label="Education">
        <ul className="grid grid-cols-1 gap-4 md:col-span-12 md:grid-cols-3 md:gap-6">
          {education.map((e) => (
            <li key={e.title}>
              <Tile className="flex h-40 flex-col justify-between">
                <p className="text-[17px] font-semibold tracking-[-0.01em]">{e.title}</p>
                <p className="text-[13px] text-muted">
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
