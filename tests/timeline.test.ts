import { describe, expect, test } from 'vitest'
import { fixture as profile } from './fixtures/profile'
import { computeTimeline } from '@/lib/timeline'

const now = new Date(2026, 11, 1)
const byName = (name: string) => computeTimeline(profile.experience, now).items.find((i) => i.shortName === name)!

describe('computeTimeline', () => {
  test('startYear is earliest start year', () => {
    expect(computeTimeline(profile.experience, now).startYear).toBe(2022)
  })

  test('items sorted by start', () => {
    expect(computeTimeline(profile.experience, now).items.map((i) => i.shortName)).toEqual([
      'FPT Software',
      'Concentrix',
      'AvePoint',
    ])
  })

  test('unsorted input gives same order', () => {
    const reversed = [...profile.experience].reverse()
    expect(computeTimeline(reversed, now).items.map((i) => i.shortName)).toEqual([
      'FPT Software',
      'Concentrix',
      'AvePoint',
    ])
  })

  test('FPT position and label', () => {
    const fpt = byName('FPT Software')
    expect(fpt.leftPct).toBe(0)
    expect(fpt.widthPct).toBeCloseTo(6.667, 2)
    expect(fpt.yearsLabel).toBe('2022')
  })

  test('Concentrix position and label', () => {
    const c = byName('Concentrix')
    expect(c.leftPct).toBeCloseTo(33.333, 2)
    expect(c.widthPct).toBeCloseTo(40, 5)
    expect(c.yearsLabel).toBe('2023 – 25')
  })

  test('current job runs to now and right-aligns label', () => {
    const a = byName('AvePoint')
    expect(a.leftPct).toBeCloseTo(83.333, 2)
    expect(a.widthPct).toBeCloseTo(16.667, 2)
    expect(a.yearsLabel).toBe('2026 – Now')
    expect(a.labelAlign).toBe('end')
  })

  test('early jobs align label start', () => {
    expect(byName('FPT Software').labelAlign).toBe('start')
  })
})

describe('current job flag', () => {
  test('only the job with end null is current', () => {
    const items = computeTimeline(profile.experience, now).items
    expect(items.map((i) => i.current)).toEqual([false, false, true])
  })
})
