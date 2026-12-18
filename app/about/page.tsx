import type { Metadata } from 'next'
import { profile } from '@/content/profile'
import { measurePhoto } from '@/lib/measure-photo'
import { AboutView } from '@/components/about/AboutView'

export const metadata: Metadata = { title: 'About' }

export default async function AboutPage() {
  const { portrait } = profile.person
  return <AboutView profile={profile} photoFit={portrait ? await measurePhoto(portrait) : undefined} />
}
