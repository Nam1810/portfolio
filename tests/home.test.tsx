import { beforeAll, describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import { fixture as profile } from './fixtures/profile'
import { Hero } from '@/components/home/Hero'
import HomePage from '@/app/page'
import { Timeline } from '@/components/home/Timeline'

const now = new Date(2026, 11, 1)

describe('Hero', () => {
  test('shows role, open-to line, name, one-liner', () => {
    render(<Hero person={profile.person} />)
    expect(screen.getByText('Technical Support Engineer')).toBeInTheDocument()
    expect(screen.getByText('Open to relocation')).toBeInTheDocument()
    const h1 = screen.getByRole('heading', { level: 1 })
    expect(h1).toHaveTextContent('Nguyen')
    expect(h1).toHaveTextContent('Phuong Nam')
    expect(screen.getByText(profile.person.oneLiner)).toBeInTheDocument()
  })

  test('role comes from content', () => {
    render(<Hero person={{ ...profile.person, role: 'Technical Operations Engineer' }} />)
    expect(screen.getByText('Technical Operations Engineer')).toBeInTheDocument()
  })

  test('available → blinking live dot (motion-safe) + sr text', () => {
    const { container } = render(<Hero person={profile.person} />)
    expect(container.querySelector('[data-live]')).not.toBeNull()
    // ping halo = the blink; motion-safe so reduced motion gets a still dot
    expect(container.querySelector('[data-live-ping]')!.className).toMatch(/motion-safe:animate-ping/)
    expect(screen.getByText('Available for work,')).toHaveClass('sr-only')
  })

  test('not available → no live dot', () => {
    const { container } = render(<Hero person={{ ...profile.person, available: false }} />)
    expect(container.querySelector('[data-live]')).toBeNull()
  })

  test('location line uses a filled (solid) map pin from heroicons', () => {
    const { container } = render(<Hero person={profile.person} />)
    const pin = container.querySelector('svg[data-pin]')!
    expect(pin).toHaveAttribute('fill', 'currentColor')
    expect(pin).toHaveAttribute('aria-hidden', 'true')
  })

  test('eyebrow is regular body size, not semibold eyebrow', () => {
    const { container } = render(<Hero person={profile.person} />)
    const p = container.querySelector('[data-eyebrow]')!
    expect(p.className).not.toMatch(/font-semibold|md:text-eyebrow/)
    expect(p.className).toMatch(/text-body/)
  })

  test('hero fills 88% of the viewport height', () => {
    const { container } = render(<Hero person={profile.person} />)
    expect(container.querySelector('section')!.className).toMatch(/min-h-\[88svh\]/)
  })
})

describe('Selected work header', () => {
  beforeAll(() => {
    // jsdom has no canvas or matchMedia
    HTMLCanvasElement.prototype.getContext = (() => null) as never
    window.matchMedia = ((q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} })) as never
  })

  test('"View all" button on the heading line goes to Works', async () => {
    render(await HomePage())
    const link = screen.getByRole('link', { name: 'View all works' })
    expect(link).toHaveAttribute('href', '/works')
    expect(link).toHaveTextContent('View all')
    const line = screen.getByRole('heading', { name: 'Selected work' }).parentElement!
    expect(line).toContainElement(link)
    expect(line).toHaveClass('flex', 'justify-between')
    // plain text + arrow, no pill
    expect(link).toHaveClass('bg-transparent', 'hover:bg-transparent', 'px-0', 'text-body-sm', 'text-muted-2', 'hover:text-ink')
    expect(link.className).not.toMatch(/(^| )bg-fill/)
    expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })
})

describe('Timeline', () => {
  test('label, items, years', () => {
    render(<Timeline experience={profile.experience} now={now} />)
    expect(screen.getByText('2022 → Now')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getAllByText('2023 – 25').length).toBeGreaterThan(0)
  })

  test('first bar starts at 0%', () => {
    const { container } = render(<Timeline experience={profile.experience} now={now} />)
    const bar = container.querySelector('[data-timeline-bar="FPT Software"]') as HTMLElement
    expect(bar.style.left).toBe('0%')
  })
})

describe('Timeline live dot (signature)', () => {
  test('exactly one live dot, on the current job', () => {
    const { container } = render(<Timeline experience={profile.experience} now={now} />)
    const dots = container.querySelectorAll('[data-live]')
    expect(dots).toHaveLength(1)
    expect(dots[0].closest('li')).toHaveTextContent('AvePoint')
  })
})
