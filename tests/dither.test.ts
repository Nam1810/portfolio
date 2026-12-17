import { describe, expect, test } from 'vitest'
import { ditherPoints } from '@/lib/dither'

// grid: w x h cells, lum 0 (black) – 1 (white), alpha 0–1
const grid = (w: number, h: number, lum: number, alpha = 1) => ({
  w,
  h,
  lum: new Float32Array(w * h).fill(lum),
  alpha: new Float32Array(w * h).fill(alpha),
})

describe('ditherPoints', () => {
  test('black opaque → every cell is a dot', () => {
    expect(ditherPoints(grid(10, 10, 0))).toHaveLength(100)
  })

  test('white → no dots', () => {
    expect(ditherPoints(grid(10, 10, 1))).toHaveLength(0)
  })

  test('transparent cells never get dots', () => {
    expect(ditherPoints(grid(10, 10, 0, 0))).toHaveLength(0)
  })

  test('mid grey → about half the cells', () => {
    const n = ditherPoints(grid(20, 20, 0.5)).length
    expect(n).toBeGreaterThan(160)
    expect(n).toBeLessThan(240)
  })

  test('points carry grid coords', () => {
    const pts = ditherPoints(grid(3, 2, 0))
    expect(pts[0]).toEqual({ x: 0, y: 0 })
    expect(pts.at(-1)).toEqual({ x: 2, y: 1 })
  })
})

import { inRoundedBottom } from '@/lib/dither'

describe('inRoundedBottom', () => {
  // box 100x100, radius 20
  test('centre and top corners are kept', () => {
    expect(inRoundedBottom(50, 50, 100, 100, 20)).toBe(true)
    expect(inRoundedBottom(0, 0, 100, 100, 20)).toBe(true)
    expect(inRoundedBottom(99, 0, 100, 100, 20)).toBe(true)
  })
  test('bottom corners are cut', () => {
    expect(inRoundedBottom(1, 99, 100, 100, 20)).toBe(false)
    expect(inRoundedBottom(99, 99, 100, 100, 20)).toBe(false)
  })
  test('just inside the curve is kept', () => {
    expect(inRoundedBottom(20, 99, 100, 100, 20)).toBe(true)
    expect(inRoundedBottom(6, 86, 100, 100, 20)).toBe(true)
  })
})
