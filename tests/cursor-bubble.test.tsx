import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { AboutView } from '@/components/about/AboutView'
import { CursorBubble } from '@/components/ds'
import { placeBubble, TAP_MS } from '@/lib/bubble'
import { ARRIVE_MS, SPIN_MS } from '@/lib/spin'
import { fixture as profile } from './fixtures/profile'

let resized = () => {}
beforeEach(() => {
  // jsdom has no ResizeObserver
  vi.stubGlobal('ResizeObserver', class {
    constructor(cb: () => void) {
      resized = cb
    }
    observe() {}
    disconnect() {}
  })
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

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

test('filled hand from the icon library after the text, tilted', () => {
  setup()
  const hand = screen.getByText('Lz nghĩ lz là..').querySelector('svg')!
  expect(hand).toHaveClass('-rotate-15', 'stroke-black', 'paint-order-stroke', 'overflow-visible')
  expect(hand).toHaveAttribute('fill', 'currentColor')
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
  // only the language greetings are left
  expect(container.querySelectorAll('[data-cursor]')).toHaveLength(profile.languages.length)
  expect(screen.queryByText('Lz nghĩ lz là..')).toBeNull()
})

test('bubble that grows with a still cursor moves out of the window edge', () => {
  const { cursor } = setup()
  const bubble = screen.getByText('Lz nghĩ lz là..')
  Object.defineProperty(bubble, 'offsetWidth', { value: 40, configurable: true })
  on(screen.getByRole('button'), window.innerWidth - 60, 400)
  expect(cursor).toHaveAttribute('data-place', 'top right')
  Object.defineProperty(bubble, 'offsetWidth', { value: 150, configurable: true })
  act(() => resized())
  expect(cursor).toHaveAttribute('data-place', 'top left')
})

describe('About photo: each side has its own bubble', () => {
  const person = {
    ...profile.person,
    portrait: '/images/portrait.png',
    portraitBubble: 'Lz nghĩ lz là..',
    portraitBack: { src: '/images/back.png', alt: 'Cartoon', bubble: 'shiiii' },
  }
  const says = () => document.querySelector('[data-cursor]')!.textContent
  const flip = () => fireEvent.click(screen.getByRole('button', { name: 'Flip the photo' }))
  const show = (reduce: boolean, p = person) => {
    vi.useFakeTimers()
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: reduce && q.includes('reduce'), media: q }))
    Element.prototype.animate = (() => ({})) as never
    render(<AboutView profile={{ ...profile, person: p }} />)
  }

  test('changes as the other side arrives, and back again', () => {
    show(false)
    flip()
    expect(says()).toBe('Lz nghĩ lz là..')
    act(() => vi.advanceTimersByTime(ARRIVE_MS))
    expect(says()).toBe('shiiii')
    act(() => vi.advanceTimersByTime(SPIN_MS))
    flip()
    act(() => vi.advanceTimersByTime(ARRIVE_MS))
    expect(says()).toBe('Lz nghĩ lz là..')
  })

  test('reduced motion: changes at once', () => {
    show(true)
    flip()
    expect(says()).toBe('shiiii')
  })

  test('back without its own bubble keeps the front one', () => {
    show(true, { ...person, portraitBack: { src: '/images/back.png', alt: 'Cartoon' } as typeof person.portraitBack })
    flip()
    expect(says()).toBe('Lz nghĩ lz là..')
  })
})

describe('tap', () => {
  const setupTap = () => {
    vi.useFakeTimers()
    const { container } = render(
      <CursorBubble text="chào nha" lang="vi" icon="wave" tap>
        <button>Xin chào</button>
      </CursorBubble>,
    )
    return container.querySelector<HTMLElement>('[data-cursor]')!
  }

  test('finger tap: bubble at once, gone by itself', () => {
    const cursor = setupTap()
    const button = screen.getByRole('button')
    fireEvent.pointerDown(button, { pointerType: 'touch' })
    fireEvent.click(button, { clientX: 130, clientY: 90, detail: 1 })
    expect(cursor).toHaveAttribute('data-on', 'true')
    expect(screen.getByText('chào nha').className).not.toMatch(/delay/)
    act(() => vi.advanceTimersByTime(TAP_MS))
    expect(cursor).toHaveAttribute('data-on', 'false')
  })

  test('Enter key: shown over the button, gone on blur', () => {
    const cursor = setupTap()
    const button = screen.getByRole('button')
    button.getBoundingClientRect = () => ({ left: 200, top: 300, width: 80, height: 40 }) as DOMRect
    fireEvent.click(button, { detail: 0 })
    expect(cursor).toHaveAttribute('data-on', 'true')
    expect(cursor.style.transform).toBe('translate(240px, 300px)')
    fireEvent.blur(button)
    expect(cursor).toHaveAttribute('data-on', 'false')
  })

  test('mouse click does not cut the hover bubble short', () => {
    const cursor = setupTap()
    const button = screen.getByRole('button')
    on(button, 130, 90)
    fireEvent.pointerDown(button, { pointerType: 'mouse' })
    fireEvent.click(button, { clientX: 130, clientY: 90, detail: 1 })
    act(() => vi.advanceTimersByTime(TAP_MS * 2))
    expect(cursor).toHaveAttribute('data-on', 'true')
  })
})
