import { describe, expect, test } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { AboutView } from '@/components/about/AboutView'
import { CursorBubble } from '@/components/ds'
import { placeBubble } from '@/lib/bubble'
import { fixture as profile } from './fixtures/profile'

const setup = () => {
  const { container } = render(
    <CursorBubble text="Lz nghĩ lz là..">
      <p>beside</p>
      <button>card</button>
    </CursorBubble>,
  )
  const wrap = container.firstElementChild as HTMLElement
  wrap.getBoundingClientRect = () => ({ left: 100, top: 50 }) as DOMRect
  return { wrap, cursor: container.querySelector<HTMLElement>('[data-cursor]')! }
}
const on = (el: Element, x: number, y: number, pointerType = 'mouse') => fireEvent.pointerMove(el, { clientX: x, clientY: y, pointerType })

test('circle shows on the cursor only while it is over the card', () => {
  const { wrap, cursor } = setup()
  expect(cursor).toHaveAttribute('data-on', 'false')
  on(screen.getByRole('button'), 130, 90)
  expect(cursor).toHaveAttribute('data-on', 'true')
  expect(cursor.style.transform).toBe('translate(30px, 40px)')
  on(screen.getByText('beside'), 110, 60)
  expect(cursor).toHaveAttribute('data-on', 'false')
  on(screen.getByRole('button'), 130, 90)
  fireEvent.pointerLeave(wrap)
  expect(cursor).toHaveAttribute('data-on', 'false')
})

test('bubble follows 0.6s after the circle, gone at once on leave; decorative', () => {
  const { cursor } = setup()
  const bubble = screen.getByText('Lz nghĩ lz là..')
  expect(bubble.className).not.toMatch(/delay/)
  on(screen.getByRole('button'), 130, 90)
  expect(bubble).toHaveClass('visible', 'delay-[600ms,600ms,600ms,0ms]')
  expect(cursor).toHaveAttribute('aria-hidden', 'true')
})

describe('placeBubble', () => {
  const at = (x: number, y: number) => placeBubble({ x, y, w: 150, h: 36, vw: 1000 })
  test('default: above, to the right of the cursor', () => {
    expect(at(500, 400)).toEqual({ side: 'right', edge: 'top' })
  })
  test('no room on the right → left', () => {
    expect(at(950, 400)).toEqual({ side: 'left', edge: 'top' })
  })
  test('no room above (nav bar counts) → below', () => {
    expect(at(500, 80)).toEqual({ side: 'right', edge: 'bottom' })
  })
  test('corner → both', () => {
    expect(at(990, 60)).toEqual({ side: 'left', edge: 'bottom' })
  })
  test('too narrow for either side → the roomier one', () => {
    expect(placeBubble({ x: 60, y: 400, w: 150, h: 36, vw: 160 }).side).toBe('right')
    expect(placeBubble({ x: 120, y: 400, w: 150, h: 36, vw: 160 }).side).toBe('left')
  })
})

test('bubble switches side while the cursor moves toward the window edge', () => {
  const { cursor } = setup()
  Object.defineProperty(screen.getByText('Lz nghĩ lz là..'), 'offsetWidth', { value: 150 })
  on(screen.getByRole('button'), 300, 400)
  expect(cursor).toHaveAttribute('data-place', 'top right')
  on(screen.getByRole('button'), window.innerWidth - 20, 400)
  expect(cursor).toHaveAttribute('data-place', 'top left')
})

test('filled pixel hand after the text, tilted, kept crisp', () => {
  setup()
  const hand = screen.getByText('Lz nghĩ lz là..').querySelector('img')!
  expect(hand).toHaveAttribute('src', expect.stringContaining('pixel-pointer.png'))
  expect(hand).toHaveAttribute('alt', '')
  expect(hand).toHaveClass('pixelated', 'max-w-none', '-rotate-15')
  expect(hand.previousSibling).toHaveTextContent('Lz nghĩ lz là..')
})

test('touch shows nothing', () => {
  const { cursor } = setup()
  on(screen.getByRole('button'), 130, 90, 'touch')
  expect(cursor).toHaveAttribute('data-on', 'false')
})

test('About: wraps the photo when the content has a bubble text, absent otherwise', () => {
  const person = { ...profile.person, portrait: '/images/portrait.png' }
  const { container, rerender } = render(<AboutView profile={{ ...profile, person: { ...person, portraitBubble: 'Lz nghĩ lz là..' } }} />)
  expect(container.querySelector('[data-cursor]')).toHaveTextContent('Lz nghĩ lz là..')
  rerender(<AboutView profile={{ ...profile, person }} />)
  expect(container.querySelector('[data-cursor]')).toBeNull()
})
