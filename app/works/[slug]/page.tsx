import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { profile } from '@/content/profile'
import { getAllSlugs, getNextWork, getWork } from '@/lib/works'
import { WorkDetail } from '@/components/works/WorkDetail'

// blocking route: keeps a real 404 status for unknown slugs (pages are prerendered, so still fast)
export const instant = false

export function generateStaticParams() {
  return getAllSlugs(profile.works).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps<'/works/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const work = getWork(profile.works, slug)
  return work ? { title: work.title, description: work.summary } : {}
}

export default async function WorkPage({ params }: PageProps<'/works/[slug]'>) {
  const { slug } = await params
  const work = getWork(profile.works, slug)
  if (!work) notFound()
  return <WorkDetail work={work} next={getNextWork(profile.works, slug)} />
}
