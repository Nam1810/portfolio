import { describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Footer } from '@/components/ds'
import { fixture as profile } from './fixtures/profile'

const p = profile.person

describe('Footer', () => {
  test('closing heading + labelled Email and LinkedIn buttons', () => {
    render(<Footer name={p.name} email={p.email} linkedin={p.linkedin} year="2026" />)
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Let’s work together')
    expect(screen.getByRole('link', { name: 'Email' })).toHaveAttribute('href', `mailto:${p.email}`)
    expect(screen.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', p.linkedin)
  })

  test('copyright with year and full name, no raw email text', () => {
    render(<Footer name={p.name} email={p.email} linkedin={p.linkedin} year="2026" />)
    expect(screen.getByText(`© 2026 ${p.name}`)).toBeInTheDocument()
    expect(screen.queryByText(p.email)).toBeNull()
  })

  test('gray band, no lines', () => {
    render(<Footer name={p.name} email={p.email} linkedin={p.linkedin} year="2026" />)
    const f = screen.getByRole('contentinfo')
    expect(f.className).toMatch(/bg-surface/)
    expect(f.className).not.toMatch(/border/)
  })
})
