import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { Marquee } from '@/components/ds'
import { GHOST_EVERY, smearAt } from '@/components/ds/Marquee'

const css = readFileSync('app/globals.css', 'utf8')

test('loops identical copies; only the first is exposed', () => {
  const { container } = render(<Marquee label="Tools" items={['a', 'b']} />)
  const lists = [...container.querySelectorAll('ul')]
  expect(lists.length).toBeGreaterThan(1)
  for (const l of lists) expect(l).toHaveTextContent('ab')
  expect(screen.getAllByRole('list')).toHaveLength(1)
  expect(screen.getByRole('list', { name: 'Tools' })).toBe(lists[0])
})

test('moves by exactly one copy, so the loop has no jump', () => {
  const { container } = render(<Marquee label="Tools" items={['a', 'b']} />)
  const n = container.querySelectorAll('ul').length
  expect(css).toMatch(new RegExp(`@keyframes marquee\\s*{\\s*to\\s*{\\s*transform:\\s*translateX\\(calc\\(-100% / ${n}\\)\\)`))
})

test('only moves when motion is allowed, pauses under the cursor; reduced motion wraps one copy', () => {
  const { container } = render(<Marquee label="Tools" items={['a', 'b']} />)
  const track = container.querySelector('[data-marquee-track]')!
  expect(track.className).toMatch(/motion-safe:animate-\[marquee_/)
  expect(track.className).toMatch(/group-hover\/marquee:paused/)
  const [first, ...rest] = container.querySelectorAll('ul')
  expect(first).toHaveClass('motion-reduce:flex-wrap')
  for (const l of rest) expect(l).toHaveClass('motion-reduce:hidden')
})

beforeEach(() => {
  // jsdom has no Web Animations
  Element.prototype.getAnimations = () => []
})
afterEach(() => {
  delete (Element.prototype as Partial<Element>).getAnimations
})

test('speed button: says x1, each click goes x2, x5, x100, x100,000, then x1 again, without restarting the strip', () => {
  const updatePlaybackRate = vi.fn()
  Element.prototype.getAnimations = (() => [{ updatePlaybackRate }]) as never
  render(<Marquee label="Tools" items={['a', 'b']} />)
  const btn = screen.getByRole('button', { name: 'Scroll speed x1' })
  expect(btn).toHaveTextContent('x1')
  const seen = [1, 2, 3, 4, 5].map(() => {
    fireEvent.click(btn)
    return btn.textContent
  })
  expect(seen).toEqual(['x2', 'x5', 'x100', 'x100,000', 'x1'])
  expect(updatePlaybackRate.mock.calls.flat()).toEqual([2, 5, 100, 100000, 1])
})

test('speed button: very light gray, darker on hover, gone when nothing moves', () => {
  render(<Marquee label="Tools" items={['a', 'b']} />)
  expect(screen.getByRole('button')).toHaveClass('text-fill-2', 'hover:text-muted-2', 'motion-reduce:hidden')
})

test('motion blur: none at x1, stronger at every faster speed, sideways only, off while paused', () => {
  const { container } = render(<Marquee label="Tools" items={['a', 'b']} />)
  const smear = container.querySelector<HTMLElement>('[data-smear]')!
  const unsmear = smear.firstElementChild as HTMLElement
  const amount = () => parseFloat(smear.style.getPropertyValue('--smear'))
  expect(amount()).toBe(0)
  expect(smear.style.transform).toBe('')
  let last = 0
  for (let i = 0; i < 4; i++) {
    fireEvent.click(screen.getByRole('button'))
    expect(amount()).toBeGreaterThan(last)
    last = amount()
  }
  // blurred while squeezed, then stretched back: smears along x, hardly along y
  expect(smear.style.transform).toBe('scaleX(100)')
  expect(unsmear.style.transform).toBe('scaleX(0.01)')
  expect(last).toBeLessThan(1.5)
  expect(smear.className).toMatch(/group-hover\/marquee:blur-none/)
  fireEvent.click(screen.getByRole('button'))
  expect(amount()).toBe(0)
})

test('blur matches the distance covered while a film shutter (1/48s) is open', () => {
  expect(smearAt(1)).toBe(0) // under half a pixel: sharp
  // x5 ≈ 225px/s → 4.7px per exposure → 1.35px of gaussian blur
  expect(smearAt(5)).toBeCloseTo(1.35, 1)
  expect(smearAt(100) / smearAt(5)).toBeCloseTo(20)
  expect(smearAt(100_000)).toBe(110) // capped: already one solid beam
})

describe('afterimage', () => {
  const animate = vi.fn()
  beforeEach(() => {
    vi.useFakeTimers()
    Element.prototype.animate = animate as never
  })
  afterEach(() => {
    vi.useRealTimers()
    animate.mockReset()
    delete (Element.prototype as Partial<Element>).animate
  })
  const faster = (n: number) => {
    for (let i = 0; i < n; i++) fireEvent.click(screen.getByRole('button'))
  }

  test('only at x100,000: a sharp copy flashes up every once in a while', () => {
    const { container } = render(<Marquee label="Tools" items={['a', 'b']} />)
    faster(3)
    expect(container.querySelector('[data-ghost]')).toBeNull()
    act(() => vi.advanceTimersByTime(GHOST_EVERY[1] * 3))
    expect(animate).not.toHaveBeenCalled()

    faster(1)
    const ghost = container.querySelector('[data-ghost]')!
    expect(ghost).toHaveAttribute('aria-hidden', 'true')
    expect(ghost).toHaveClass('opacity-0', 'bg-paper', 'group-hover/marquee:invisible')
    act(() => vi.advanceTimersByTime(GHOST_EVERY[1] * 4))
    expect(animate.mock.calls.length).toBeGreaterThanOrEqual(4)
    // comes up at once, then fades to nothing
    const frames = animate.mock.calls[0][0] as Keyframe[]
    expect(frames.at(-1)!.opacity).toBe(0)
  })

  test('never more than one a second (no strobing), and stops at the next speed', () => {
    render(<Marquee label="Tools" items={['a', 'b']} />)
    expect(GHOST_EVERY[0]).toBeGreaterThanOrEqual(1000)
    faster(5)
    act(() => vi.advanceTimersByTime(GHOST_EVERY[1] * 3))
    expect(animate).not.toHaveBeenCalled()
  })
})
