import { describe, expect, test } from 'vitest'
import { fixture as profile } from './fixtures/profile'
import { getAllSlugs, getNextWork, getWork } from '@/lib/works'

const works = profile.works

describe('works lookup', () => {
  test('getAllSlugs returns 3 unique slugs', () => {
    const slugs = getAllSlugs(works)
    expect(slugs).toHaveLength(3)
    expect(new Set(slugs).size).toBe(3)
  })

  test('getWork finds by slug', () => {
    expect(getWork(works, works[1].slug)).toBe(works[1])
  })

  test('getWork unknown slug → undefined', () => {
    expect(getWork(works, 'nope')).toBeUndefined()
  })

  test('getNextWork first → second', () => {
    expect(getNextWork(works, works[0].slug)).toBe(works[1])
  })

  test('getNextWork wraps last → first', () => {
    expect(getNextWork(works, works[2].slug)).toBe(works[0])
  })

  test('getNextWork with single work → null', () => {
    expect(getNextWork([works[0]], works[0].slug)).toBeNull()
  })

  test('getNextWork unknown slug → null', () => {
    expect(getNextWork(works, 'nope')).toBeNull()
  })
})
