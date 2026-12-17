import type { Metadata } from 'next'
import { Button, Grid } from '@/components/ds'

export const metadata: Metadata = { title: 'Not found' }

export default function NotFound() {
  return (
    <Grid className="min-h-[70vh] content-center pt-12 pb-24 md:pt-20 md:pb-32">
      <div className="md:col-span-12">
        <p className="text-display font-semibold leading-none text-surface md:text-[12rem]">
          404
        </p>
        <h1 className="mt-6 text-display-sm font-semibold md:text-title">This page isn’t here</h1>
        <div className="mt-10">
          <Button href="/">Back to Home</Button>
        </div>
      </div>
    </Grid>
  )
}
