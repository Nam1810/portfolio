import type { Experience } from '@/content/types'

export interface TimelineItem {
  shortName: string
  accent: string
  logo?: string
  leftPct: number
  widthPct: number
  yearsLabel: string
  labelAlign: 'start' | 'end'
  /** end null = job still running (gets the live dot) */
  current: boolean
}

const monthIndex = (ym: string) => {
  const [y, m] = ym.split('-').map(Number)
  return y * 12 + (m - 1)
}

function yearsLabel(start: string, end: string | null): string {
  const sy = Number(start.slice(0, 4))
  if (end === null) return `${sy} – Now`
  const ey = Number(end.slice(0, 4))
  return sy === ey ? `${sy}` : `${sy} – ${String(ey).slice(2)}`
}

export function computeTimeline(exp: Experience[], now: Date): { startYear: number; items: TimelineItem[] } {
  const sorted = [...exp].sort((a, b) => monthIndex(a.start) - monthIndex(b.start))
  if (sorted.length === 0) return { startYear: now.getFullYear(), items: [] }

  const min = monthIndex(sorted[0].start)
  const nowM = now.getFullYear() * 12 + now.getMonth()
  const total = Math.max(nowM - min + 1, 1)

  const items = sorted.map((e): TimelineItem => {
    const s = monthIndex(e.start)
    const end = e.end === null ? nowM : monthIndex(e.end)
    const leftPct = ((s - min) / total) * 100
    return {
      shortName: e.shortName,
      accent: e.accent,
      logo: e.logo,
      leftPct,
      widthPct: ((end + 1 - s) / total) * 100,
      yearsLabel: yearsLabel(e.start, e.end),
      labelAlign: leftPct > 70 ? 'end' : 'start',
      current: e.end === null,
    }
  })

  return { startYear: Number(sorted[0].start.slice(0, 4)), items }
}
