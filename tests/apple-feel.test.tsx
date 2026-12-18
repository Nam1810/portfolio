import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Button, Nav } from '@/components/ds'
import { WorksGrid } from '@/components/works/WorksGrid'
import { fixture } from './fixtures/profile'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

// apple-design skill (emilkowalski/skills): response on press, translucent chrome, accessibility fallbacks.
const css = readFileSync(join(process.cwd(), 'app/globals.css'), 'utf8')

describe('response: feedback on pointer-down', () => {
  test('button presses down to 0.97, motion-safe, no shadcn nudge', () => {
    render(<Button href={null}>Go</Button>)
    const b = screen.getByRole('button', { name: 'Go' })
    expect(b).toHaveClass('motion-safe:active:scale-[0.97]')
    expect(b.className).not.toMatch(/translate-y-px/)
  })

  test('work card presses down to 0.98, motion-safe', () => {
    render(<WorksGrid works={fixture.works} />)
    expect(screen.getAllByRole('link')[0]).toHaveClass('motion-safe:active:scale-[0.98]')
  })
})

describe('materials: translucent nav', () => {
  test('every -webkit-backdrop-filter is followed by the standard one (the build drops a standard one placed first)', () => {
    const order = [...css.matchAll(/(-webkit-)?backdrop-filter:/g)].map((m) => (m[1] ? 'webkit' : 'standard'))
    const prefixed = order.flatMap((o, i) => (o === 'webkit' ? [order[i + 1]] : []))
    expect(prefixed).toEqual(['standard', 'standard', 'standard'])
  })

  test('nav is a sticky translucent layer content scrolls under', () => {
    const { container } = render(<Nav shortName="Nam" />)
    expect(container.querySelector('header')).toHaveClass('nav-material', 'sticky', 'top-0')
  })

  test('material is blur + saturate, solid under reduced transparency and more contrast', () => {
    expect(css).toMatch(/\.nav-material\s*{[^}]*backdrop-filter:\s*blur\(20px\) saturate\(180%\)/)
    expect(css).toMatch(/@media \(prefers-reduced-transparency: reduce\)\s*{\s*\.nav-material\s*{[^}]*backdrop-filter:\s*none/)
    expect(css).toMatch(/@media \(prefers-contrast: more\)\s*{\s*\.nav-material\s*{[^}]*backdrop-filter:\s*none/)
  })
})

test('typography: optical sizing on', () => {
  expect(css).toMatch(/font-optical-sizing:\s*auto/)
})
