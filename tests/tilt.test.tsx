import { afterEach, describe, expect, test, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { AboutView } from '@/components/about/AboutView'
import { Tilt } from '@/components/ds'
import { opaqueBounds } from '@/lib/dither'
import { roundedPhotoClip } from '@/lib/photo'
import { fixture as profile } from './fixtures/profile'

describe('opaqueBounds', () => {
  test('box around the visible pixels', () => {
    // 4×3, opaque at (1,1) and (2,2)
    const a = new Float32Array(12)
    a[1 * 4 + 1] = 1
    a[2 * 4 + 2] = 0.9
    expect(opaqueBounds(a, 4, 3)).toEqual({ x: 1, y: 1, w: 2, h: 2 })
  })
  test('nothing visible → null', () => {
    expect(opaqueBounds(new Float32Array(12), 4, 3)).toBeNull()
  })
})

describe('roundedPhotoClip', () => {
  test('cuts sides and bottom to the visible area (never the soft top of the hair) and rounds only its bottom corners, in real pixels on both axes', () => {
    // 100×200 photo, visible box 80×150 at (10, 20): radius 14% of 80 = 11.2
    expect(roundedPhotoClip({ x: 10, y: 20, w: 80, h: 150 }, 100, 200)).toBe(
      'inset(0.00% 10.00% 15.00% 10.00% round 0 0 11.20% 11.20% / 0 0 5.60% 5.60%)',
    )
  })
})

describe('Tilt', () => {
  const motion = (reduce: boolean) =>
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: reduce && q.includes('reduce'), media: q }))
  const setup = () => {
    render(<Tilt>photo</Tilt>)
    const el = screen.getByText('photo')
    el.parentElement!.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 }) as DOMRect
    return el
  }
  const move = (x: number, y: number, pointerType = 'mouse') => fireEvent.pointerMove(window, { clientX: x, clientY: y, pointerType })
  afterEach(() => vi.unstubAllGlobals())

  test('leans toward the cursor, level when the cursor is on its centre', () => {
    motion(false)
    const el = setup()
    move(50, 50)
    expect(el.style.transform).toBe('rotateX(0deg) rotateY(0deg)')
    move(50 + window.innerWidth / 4, 50 + window.innerHeight / 4)
    expect(el.style.transform).toBe('rotateX(-6deg) rotateY(6deg)')
  })

  test('never past 12°, and settles flat when the cursor leaves the page', () => {
    motion(false)
    const el = setup()
    move(99999, -99999)
    expect(el.style.transform).toBe('rotateX(12deg) rotateY(12deg)')
    fireEvent.pointerLeave(document.documentElement)
    expect(el.style.transform).toBe('')
  })

  test('still for touch and reduced motion', () => {
    motion(false)
    const el = setup()
    move(400, 400, 'touch')
    expect(el.style.transform).toBe('')
    motion(true)
    move(400, 400)
    expect(el.style.transform).toBe('')
  })
})

test('About photo sits in the tilt', () => {
  render(<AboutView profile={{ ...profile, person: { ...profile.person, portrait: '/images/portrait.png' } }} />)
  expect(screen.getByRole('img', { name: /^Portrait of/ }).closest('[data-tilt]')).not.toBeNull()
})
