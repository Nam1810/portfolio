import type { Work } from '@/content/types'

export function getAllSlugs(works: Work[]): string[] {
  return works.map((w) => w.slug)
}

export function getWork(works: Work[], slug: string): Work | undefined {
  return works.find((w) => w.slug === slug)
}

/** Next work, wrapping last → first. null when fewer than 2 works or slug unknown. */
export function getNextWork(works: Work[], slug: string): Work | null {
  if (works.length < 2) return null
  const i = works.findIndex((w) => w.slug === slug)
  if (i === -1) return null
  return works[(i + 1) % works.length]
}
