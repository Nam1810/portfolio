import { describe, expect, test } from 'vitest'
import { grow, START, tileAt, type Layout } from '@/lib/tiles'

// tiles: 0 top-left, 1 top-right, 2 bottom-left, 3 bottom-right
const full = (l: Layout) => l.flat().sort()

describe('grow', () => {
  test('sideways: takes its row, old big one splits the other row', () => {
    expect(grow(START, 1, 'x')).toEqual([[0], [2, 3], [1]])
  })
  test('downwards: takes its column, the other small card stays put', () => {
    expect(grow(START, 1, 'y')).toEqual([[1], [0, 2], [3]])
  })
  test('the card that is already big does not change', () => {
    expect(grow(START, 0, 'y')).toBe(START)
  })
  test('any run of hovers: board full, exactly one big card, grown over the tile it was on', () => {
    let l: Layout = START
    for (let n = 0; n < 200; n++) {
      const i = (n * 7 + (n >> 2)) % 3
      const before = l
      l = grow(l, i, n % 5 < 2 ? 'x' : 'y')
      expect(full(l)).toEqual([0, 1, 2, 3])
      expect(l.map((t) => t.length).sort()).toEqual([1, 1, 2])
      expect(l[i]).toHaveLength(2)
      if (before[i].length === 1) expect(l[i]).toContain(before[i][0])
    }
  })
})

test('tileAt: which quarter of the board a point is in', () => {
  expect(tileAt(10, 10, 100, 100)).toBe(0)
  expect(tileAt(90, 10, 100, 100)).toBe(1)
  expect(tileAt(10, 90, 100, 100)).toBe(2)
  expect(tileAt(90, 90, 100, 100)).toBe(3)
})
