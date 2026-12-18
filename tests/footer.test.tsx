import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Footer } from '@/components/ds'
import { fixture as profile } from './fixtures/profile'

const p = profile.person

describe('Footer', () => {
  test('closing heading + labelled Email and LinkedIn buttons', () => {
    render(<Footer name={p.name} email={p.email} linkedin={p.linkedin} year="2026" credit={p.credit} />)
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Let’s work together')
    expect(screen.getByRole('link', { name: 'Email' })).toHaveAttribute('href', `mailto:${p.email}`)
    expect(screen.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', p.linkedin)
  })

  test('copyright with year and full name, no raw email text', () => {
    render(<Footer name={p.name} email={p.email} linkedin={p.linkedin} year="2026" credit={p.credit} />)
    expect(screen.getByText(`© 2026 ${p.name}`)).toBeInTheDocument()
    expect(screen.queryByText(p.email)).toBeNull()
  })

  test('credit sits at the far right of the copyright line, same style', () => {
    render(<Footer name={p.name} email={p.email} linkedin={p.linkedin} year="2026" credit={p.credit} />)
    const credit = screen.getByText(p.credit)
    const line = credit.parentElement!
    expect(line).toContainElement(screen.getByText(`© 2026 ${p.name}`))
    expect(line).toHaveClass('flex', 'justify-between', 'text-caption', 'text-muted')
    expect(credit).toHaveAttribute('lang', 'vi')
  })

  test('gray band, no lines', () => {
    render(<Footer name={p.name} email={p.email} linkedin={p.linkedin} year="2026" credit={p.credit} />)
    const f = screen.getByRole('contentinfo')
    expect(f.className).toMatch(/bg-surface/)
    expect(f.className).not.toMatch(/border/)
  })

  test('slide-under: pinned behind the page, only with motion allowed and a tall enough screen', () => {
    render(<Footer name={p.name} email={p.email} linkedin={p.linkedin} year="2026" credit={p.credit} />)
    const c = screen.getByRole('contentinfo').classList
    expect(c).toContain('motion-safe:[@media(min-height:640px)]:sticky')
    expect(c).toContain('bottom-0')
    expect(c).not.toContain('sticky')
  })

  test('slide-under: keyboard focus lifts the footer above the page covering it', () => {
    render(<Footer name={p.name} email={p.email} linkedin={p.linkedin} year="2026" credit={p.credit} />)
    expect(screen.getByRole('contentinfo').classList).toContain('has-[:focus-visible]:z-20')
  })

  test('slide-under: the page is an opaque layer above the footer', () => {
    const layout = readFileSync('app/layout.tsx', 'utf8')
    const main = layout.match(/<main className="([^"]+)"/)?.[1].split(' ')
    expect(main).toEqual(expect.arrayContaining(['relative', 'z-10', 'bg-paper', 'shadow-lift']))
  })
})
