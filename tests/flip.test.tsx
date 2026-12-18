import { afterEach, describe, expect, test, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { Portrait } from '@/components/ds'
import { SPIN_MS, spinFrames } from '@/lib/spin'

const back = { src: '/images/back.png', alt: 'Cartoon handyman' }
const show = (props = {}) => render(<Portrait src="/images/portrait.png" alt="Portrait of Nam" back={back} {...props} />)
const button = () => screen.getByRole('button', { name: 'Flip the photo' })

describe('spinFrames', () => {
  test('a few whole sideways spins plus a half one, so it lands on the other side', () => {
    const spin = spinFrames(0)
    const last = spin.at(-1)!.rotate as string
    const turned = Number(last.match(/y (-?\d+)deg/)![1])
    expect(turned % 360).toBe(180)
    expect(turned).toBeGreaterThanOrEqual(720)
  })
  test('carries on from the side it is on', () => {
    expect(spinFrames(180)[0].rotate).toBe('y 180deg')
    expect(Number((spinFrames(180).at(-1)!.rotate as string).match(/y (\d+)/)![1]) % 360).toBe(0)
  })
  test('spins in place: never leaves its spot', () => {
    for (const f of spinFrames(0)) expect(Object.keys(f).filter((k) => !['offset', 'easing', 'rotate'].includes(k))).toEqual([])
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

  test('no back image → plain photo, no button', () => {
    show({ back: null })
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByRole('img', { name: 'Portrait of Nam' })).toBeInTheDocument()
  })
})
