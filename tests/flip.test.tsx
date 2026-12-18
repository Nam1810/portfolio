import { afterEach, describe, expect, test, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { Portrait } from '@/components/ds'
import { TOSS_MS, tossFrames } from '@/lib/toss'

const back = { src: '/images/back.png', alt: 'Cartoon handyman' }
const show = (props = {}) => render(<Portrait src="/images/portrait.png" alt="Portrait of Nam" back={back} {...props} />)
const button = () => screen.getByRole('button', { name: 'Flip the photo' })

describe('tossFrames', () => {
  test('a few whole sideways spins plus a half one, so it lands on the other side', () => {
    const { spin } = tossFrames(0)
    const last = spin.at(-1)!.rotate as string
    const turned = Number(last.match(/y (-?\d+)deg/)![1])
    expect(turned % 360).toBe(180)
    expect(turned).toBeGreaterThanOrEqual(720)
  })
  test('carries on from the side it is on', () => {
    expect(tossFrames(180).spin[0].rotate).toBe('y 180deg')
    expect(Number((tossFrames(180).spin.at(-1)!.rotate as string).match(/y (\d+)/)![1]) % 360).toBe(0)
  })
  test('goes up and comes back to rest', () => {
    const { rise } = tossFrames(0)
    const y = rise.map((f) => Number((f.translate as string).split(' ')[1].replace('px', '')))
    expect(y[0]).toBe(0)
    expect(y.at(-1)).toBe(0)
    expect(Math.min(...y)).toBeLessThan(-100)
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

  test('click tosses it onto the other side, click again tosses it back', () => {
    vi.useFakeTimers()
    setup()
    show()
    fireEvent.click(button())
    expect(animate).toHaveBeenCalledTimes(2)
    expect(button()).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('img', { name: back.alt })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Portrait of Nam' })).toBeNull()
    act(() => vi.advanceTimersByTime(TOSS_MS + 10))
    fireEvent.click(button())
    expect(screen.getByRole('img', { name: 'Portrait of Nam' })).toBeInTheDocument()
  })

  test('clicks while it is in the air do nothing', () => {
    vi.useFakeTimers()
    setup()
    show()
    fireEvent.click(button())
    fireEvent.click(button())
    expect(button()).toHaveAttribute('aria-pressed', 'true')
    expect(animate).toHaveBeenCalledTimes(2)
  })

  test('reduced motion: turns over without the toss', () => {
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
