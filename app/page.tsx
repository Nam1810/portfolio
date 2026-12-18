import { profile } from '@/content/profile'
import { measurePhoto } from '@/lib/measure-photo'
import { Button, Section } from '@/components/ds'
import { Hero } from '@/components/home/Hero'
import { SkillDrop } from '@/components/home/SkillDrop'
import { WorkRows } from '@/components/works/WorkRows'

export default async function HomePage() {
  const { portrait } = profile.person
  return (
    <>
      <Hero person={profile.person} photoFit={portrait ? await measurePhoto(portrait) : undefined} />
      <Section
        label="Selected work"
        action={
          <Button href="/works" variant="text" label="View all works">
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
