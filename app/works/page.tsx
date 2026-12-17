import type { Metadata } from 'next'
import { profile } from '@/content/profile'
import { Grid } from '@/components/ds'
import { WorksGrid } from '@/components/works/WorksGrid'

export const metadata: Metadata = { title: 'Works' }

export default function WorksPage() {
  return (
    <>
      <Grid className="pt-12 pb-14 md:pt-20 md:pb-20">
        <div className="md:col-span-12">
          <p className="text-body font-semibold text-muted-2 md:text-eyebrow">Selected works</p>
          <h1 className="mt-4 text-headline-sm font-semibold md:text-headline">Works</h1>
        </div>
      </Grid>
      <Grid className="pb-24 md:pb-32">
        <WorksGrid works={profile.works} />
      </Grid>
    </>
  )
}
