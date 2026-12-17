import { profile } from '@/content/profile'
import { Pill, Section } from '@/components/ds'
import { Hero } from '@/components/home/Hero'
import { WorksGrid } from '@/components/works/WorksGrid'

export default function HomePage() {
  return (
    <>
      <Hero person={profile.person} />
      <Section label="Selected work">
        <WorksGrid works={profile.works} />
      </Section>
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
