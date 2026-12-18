import { profile } from '@/content/profile'
import { Button, Section } from '@/components/ds'
import { Hero } from '@/components/home/Hero'
import { SkillDrop } from '@/components/home/SkillDrop'
import { WorkRows } from '@/components/works/WorkRows'

export default function HomePage() {
  return (
    <>
      <Hero person={profile.person} />
      <Section
        label="Selected work"
        action={
          <Button href="/works" variant="secondary" size="sm" label="View all works">
            View all
          </Button>
        }
      >
        <WorkRows works={profile.works} />
      </Section>
      <Section>
        <SkillDrop label="Skills and tool stack" skills={[...profile.skills, ...profile.softSkills]} />
      </Section>
    </>
  )
}
