import { profile } from '@/content/profile'
import { Section } from '@/components/ds'
import { Hero } from '@/components/home/Hero'
import { SkillDrop } from '@/components/home/SkillDrop'
import { WorkRows } from '@/components/works/WorkRows'

export default function HomePage() {
  return (
    <>
      <Hero person={profile.person} />
      <Section label="Selected work">
        <WorkRows works={profile.works} />
      </Section>
      <Section>
        <SkillDrop label="My skills and tools stack" skills={[...profile.skills, ...profile.softSkills]} />
      </Section>
    </>
  )
}
