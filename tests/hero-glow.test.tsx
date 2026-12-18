import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, test } from 'vitest'
import { render } from '@testing-library/react'
import { Hero } from '@/components/home/Hero'
import { fixture as profile } from './fixtures/profile'

const css = readFileSync('app/globals.css', 'utf8')

beforeAll(() => {
  // jsdom has no canvas
  HTMLCanvasElement.prototype.getContext = (() => null) as never
})

describe('hero glow', () => {
  test('decorative layer inside the hero, behind its content', () => {
    const { container } = render(<Hero person={profile.person} />)
    const glow = container.querySelector('[data-hero-glow]')!
    expect(glow).toHaveAttribute('aria-hidden', 'true')
    expect(glow).toHaveClass('hero-glow', 'pointer-events-none', 'absolute')
    expect(glow.compareDocumentPosition(container.querySelector('h1')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  test('fades to nothing by the hero bottom through many eased stops', () => {
    const mask = css.match(/\.hero-glow\s*{[^}]*?\n\s*mask-image:\s*linear-gradient\(([\s\S]*?)\);/)![1]
    expect(mask.match(/%/g)!.length).toBeGreaterThanOrEqual(8)
    expect(mask.trim()).toMatch(/transparent 100%$/)
  })

  test('nav is clear at the page top, so it leaves no strip across the glow', () => {
    expect(css).toMatch(/@supports \(animation-timeline: scroll\(\)\)\s*{\s*\.nav-material\s*{[^}]*animation:\s*nav-frost[^}]*animation-timeline:\s*scroll\(\)/)
    expect(css).toMatch(/@keyframes nav-frost\s*{\s*from\s*{\s*background-color:\s*transparent/)
    // the solid-nav preferences switch it off
    expect(css.match(/animation:\s*none/g)).toHaveLength(2)
  })

  test('drifts only when motion is allowed', () => {
    expect(css).toMatch(/@media \(prefers-reduced-motion: no-preference\)\s*{\s*\.hero-glow\s*{[^}]*animation:\s*hero-glow/)
  })
})
