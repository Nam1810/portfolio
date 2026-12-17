import type { Metadata } from 'next'
import { profile } from '@/content/profile'
import { AboutView } from '@/components/about/AboutView'

export const metadata: Metadata = { title: 'About' }

export default function AboutPage() {
  return <AboutView profile={profile} />
}
