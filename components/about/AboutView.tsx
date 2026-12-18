import type { Experience, Profile } from '@/content/types'
import { Button, Grid, Marquee, Section } from '@/components/ds'
import type { PhotoFit } from '@/lib/photo'
import { AboutPhoto } from './AboutPhoto'
import { SayHi } from './SayHi'
import { TimelineList, type TimelineStop } from './TimelineList'

/** Oldest first, like Education. */
function jobStops(experience: Experience[]): TimelineStop[] {
  return [...experience]
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((e) => {
      const from = e.start.slice(0, 4)
      const to = e.end?.slice(0, 4) ?? 'Now'
      return {
        title: e.shortName,
        subtitle: `${e.role} · ${e.location}`,
        dates: from === to ? from : `${from} – ${to}`,
        logo: e.logo,
        current: e.end === null,
        details: e.details,
      }
    })
}

export function AboutView({ profile, photoFit }: { profile: Profile; photoFit?: PhotoFit }) {
  const { person, skills, softSkills, languages, experience, education } = profile
  return (
    <>
      <Grid as="section" className="items-center gap-y-12 pt-12 pb-24 md:pt-20 md:pb-28">
        <div className="md:col-span-7">
          <h1 className="text-eyebrow font-semibold md:text-subhead">Hi, I’m {person.shortName}</h1>
          <p className="mt-3 max-w-[34rem] text-body text-muted-2">{person.bio}</p>
        </div>
        <AboutPhoto person={person} fit={photoFit} className="ml-[calc(var(--photo-left)*-3/4)] w-3/4 md:col-span-4 md:col-start-9 md:-ml-[12%] md:w-[112%]" />
      </Grid>

      <Marquee label="Skills and tools" items={[...skills, ...softSkills]} className="mb-20 md:mb-28" />

      <Section label="Experience">
        <TimelineList label="Experience" stops={jobStops(experience)} />
      </Section>

      <Section label="Education">
        <TimelineList label="Education" stops={education} />
      </Section>

      <Section label="Languages">
        <SayHi languages={languages} />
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
