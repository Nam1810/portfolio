import { afterEach, describe, expect, test, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { Portrait } from '@/components/ds'
import { SPIN_MS, spinFrames } from '@/lib/spin'

const back = { src: '/images/back.png', alt: 'Cartoon handyman' }
const show = (props = {}) => render(<Portrait src="/images/portrait.png" alt="Portrait of Nam" back={back} {...props} />)
const button = () => screen.getByRole('button', { name: 'Flip the photo' })

describe('spinFrames', () => {
  const angles = (from: number) => spinFrames(from).map((f) => Number((f.rotate as string).match(/^y (-?[\d.]+)deg$/)![1]))
  const scales = spinFrames(0).map((f) => Number(f.scale))

  test('a few whole sideways spins plus a half one, so it lands on the other side', () => {
    const a = angles(0)
    expect(a[0]).toBe(0)
    expect(a.at(-1)).toBe(900)
    expect(angles(180)[0]).toBe(180)
    expect(angles(180).at(-1)! % 360).toBe(0)
  })

  test('friction: fastest at the first instant, only slows until it reaches the other side', () => {
    const a = angles(0)
    const speed = a.slice(1).map((x, i) => x - a[i])
    const arrives = a.findIndex((x) => x >= 900)
    for (let i = 1; i < arrives; i++) expect(speed[i]).toBeLessThan(speed[i - 1])
    expect(speed[0]).toBeGreaterThan(speed[arrives - 1] * 4)
  })

  test('swings slightly past, then settles', () => {
    const over = Math.max(...angles(0)) - 900
    expect(over).toBeGreaterThan(3)
    expect(over).toBeLessThan(15)
  })

  test('pops toward the viewer early, springs back to normal size', () => {
    const peak = Math.max(...scales)
    expect(peak).toBeGreaterThan(1.06)
    expect(peak).toBeLessThan(1.13)
    expect(scales.indexOf(peak) / scales.length).toBeLessThan(0.2)
    expect(scales[0]).toBe(1)
    expect(scales.at(-1)).toBe(1)
    expect(Math.min(...scales)).toBeLessThan(1)
  })
})

describe('flip photo', () => {
  const animate = vi.fn()
  const setup = (reduce = false) => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: reduce && q.includes('reduce'), media: q }))
    animate.mockImplementation(() => ({}))
    Element.prototype.animate = animate as never
  }
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    animate.mockReset()
    delete (Element.prototype as Partial<Element>).animate
  })

  test('starts on the front; only the visible side is read out', () => {
    setup()
    show()
    expect(button()).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('img', { name: 'Portrait of Nam' })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: back.alt })).toBeNull()
  })

  test('click spins it onto the other side, click again spins it back', () => {
    vi.useFakeTimers()
    setup()
    show()
    fireEvent.click(button())
    expect(animate).toHaveBeenCalledTimes(1)
    expect(button()).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('img', { name: back.alt })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Portrait of Nam' })).toBeNull()
    act(() => vi.advanceTimersByTime(SPIN_MS + 10))
    fireEvent.click(button())
    expect(screen.getByRole('img', { name: 'Portrait of Nam' })).toBeInTheDocument()
  })

  test('clicks while it is spinning do nothing', () => {
    vi.useFakeTimers()
    setup()
    show()
    fireEvent.click(button())
    fireEvent.click(button())
    expect(button()).toHaveAttribute('aria-pressed', 'true')
    expect(animate).toHaveBeenCalledTimes(1)
  })

  test('reduced motion: turns over without the spin', () => {
    setup(true)
    show()
    fireEvent.click(button())
    expect(animate).not.toHaveBeenCalled()
    expect(screen.getByRole('img', { name: back.alt })).toBeInTheDocument()
  })

  test('photo casts the same shadow as the card, outside the clip that would cut it off', () => {
    show()
    const lit = document.querySelector('[data-photo-shadow]')!
    expect(lit).toHaveClass('drop-shadow-[0_12px_20px_rgb(0_0_0/0.12)]')
    expect(lit).toContainElement(screen.getByRole('img', { name: 'Portrait of Nam' }))
    expect((lit as HTMLElement).style.clipPath).toBe('')
  })

  test('no back image → plain photo, no button', () => {
    show({ back: null })
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByRole('img', { name: 'Portrait of Nam' })).toBeInTheDocument()
  })
})
