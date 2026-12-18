import { readFileSync } from 'node:fs'
import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

import { AboutView } from '@/components/about/AboutView'
import { Button, CursorBubble, Footer, Grid, Nav } from '@/components/ds'
import { Hero } from '@/components/home/Hero'
import { WorksGrid } from '@/components/works/WorksGrid'
import { TAP_MS } from '@/lib/bubble'
import { fixture as profile } from './fixtures/profile'

// Layout itself is checked in a real browser; these pin the choices that fixed it.

test('menu links: a finger-sized area, not just the text', () => {
  render(<Nav shortName="Nam" />)
  for (const name of ['Works', 'About']) expect(screen.getByRole('link', { name })).toHaveClass('py-3', 'px-3')
})

test('works titles are only cut on wide screens; on tablets they wrap', () => {
  render(<WorksGrid works={profile.works} />)
  for (const h of screen.getAllByRole('heading', { level: 2 })) {
    expect(h).toHaveClass('lg:truncate')
    expect(h).not.toHaveClass('md:truncate')
  }
})

test('name grows in steps, so "Phuong Nam" stays on one line', () => {
  render(<Hero person={profile.person} />)
  expect(screen.getByRole('heading', { level: 1 })).toHaveClass('text-headline-sm', 'min-[360px]:text-hero-sm', 'lg:text-headline', 'xl:text-hero')
})

test('cut-out photos: their empty left side is pulled out on phones, so the person lines up with the text', () => {
  const person = { ...profile.person, portrait: '/images/portrait.png' }
  const fit = { ratio: 1, card: { left: '20%' } }
  const { container } = render(
    <>
      <Hero person={person} photoFit={fit} />
      <AboutView profile={{ ...profile, person }} photoFit={fit} />
    </>,
  )
  const pulled = [...container.querySelectorAll<HTMLElement>('[style*="--photo-left"]')]
  expect(pulled.map((e) => e.style.getPropertyValue('--photo-left'))).toEqual(['20%', '20%'])
})

test('page width is in rem and the base size goes up on big monitors, so the whole site scales together', () => {
  const { container } = render(<Grid>x</Grid>)
  expect(container.firstChild).toHaveClass('max-w-page')
  const css = readFileSync('app/globals.css', 'utf8')
  expect(css).toMatch(/--container-page: 80rem/)
  expect(css).toMatch(/@media \(min-width: 1920px\)[^}]*font-size: 112\.5%/)
  expect(css).toMatch(/@media \(min-width: 2400px\)[^}]*font-size: 125%/)
})

describe('phones have no hover', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  const setup = (touch: boolean) => {
    vi.useFakeTimers()
    let seen = () => {}
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: touch && q === '(hover: none)', media: q }))
    vi.stubGlobal('IntersectionObserver', class {
      constructor(cb: (e: { isIntersecting: boolean }[]) => void) {
        seen = () => cb([{ isIntersecting: true }])
      }
      observe() {}
      disconnect() {}
    })
    const { container } = render(
      <CursorBubble text="chào nha" tap hint>
        <button>Xin chào</button>
      </CursorBubble>,
    )
    return { cursor: container.querySelector('[data-cursor]')!, see: () => act(() => seen()) }
  }

  test('touch: bubble shows itself once when scrolled to, then goes', () => {
    const { cursor, see } = setup(true)
    expect(cursor).toHaveAttribute('data-on', 'false')
    see()
    expect(cursor).toHaveAttribute('data-on', 'true')
    act(() => vi.advanceTimersByTime(TAP_MS))
    expect(cursor).toHaveAttribute('data-on', 'false')
  })

  test('mouse: no hint', () => {
    const { cursor, see } = setup(false)
    see()
    expect(cursor).toHaveAttribute('data-on', 'false')
  })

  test('footer bubble is always there', () => {
    const p = profile.person
    render(<Footer name={p.name} email={p.email} linkedin={p.linkedin} year="2026" credit={p.credit} />)
    expect(screen.getByRole('tooltip', { hidden: true })).toHaveClass('[@media(hover:none)]:visible', '[@media(hover:none)]:opacity-100')
  })

  test('button arrow turns while pressed', () => {
    render(<Button href="https://example.com">LinkedIn</Button>)
    expect(screen.getByRole('link').querySelector('svg')).toHaveClass('motion-safe:group-active/out:rotate-45')
  })
})
