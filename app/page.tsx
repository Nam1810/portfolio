import { profile } from '@/content/profile'
import { getBuildTime } from '@/lib/now'
import { Pill, Section } from '@/components/ds'
import { Hero } from '@/components/home/Hero'
import { Timeline } from '@/components/home/Timeline'

export default async function HomePage() {
  const now = new Date(await getBuildTime())
  return (
    <>
      <Hero person={profile.person} />
      <Timeline experience={profile.experience} now={now} />
      <Section label="What I work with">
        <ul className="flex flex-wrap gap-2.5 md:col-span-12" aria-label="Skills">
          {profile.homeSkills.map((s) => (
            <li key={s}>
              <Pill>{s}</Pill>
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}
