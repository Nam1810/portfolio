import { expect, test } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { AboutView } from '@/components/about/AboutView'
import { CursorBubble } from '@/components/ds'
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
  expect(bubble).toHaveClass('visible', 'delay-600')
  expect(cursor).toHaveAttribute('aria-hidden', 'true')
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
