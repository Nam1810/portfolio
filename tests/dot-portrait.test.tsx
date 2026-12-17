import { beforeAll, describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DotPortrait } from '@/components/ds'
import { Hero } from '@/components/home/Hero'
import { fixture as profile } from './fixtures/profile'

beforeAll(() => {
  // jsdom has no canvas
  HTMLCanvasElement.prototype.getContext = (() => null) as never
})

describe('DotPortrait', () => {
  test('labelled image, canvas hidden from AT', () => {
    const { container } = render(<DotPortrait src="/images/portrait.png" alt="Portrait of Nam" initials="N" />)
    expect(screen.getByRole('img', { name: 'Portrait of Nam' })).toBeInTheDocument()
    expect(container.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true')
  })

  test('no photo → initials placeholder, no canvas', () => {
    const { container } = render(<DotPortrait src={null} alt="Portrait of Nam" initials="N" />)
    expect(screen.getByRole('img', { name: 'Portrait of Nam' })).toHaveTextContent('N')
    expect(container.querySelector('canvas')).toBeNull()
  })

  test('hero uses the dot portrait when a photo is set', () => {
    const { container } = render(<Hero person={{ ...profile.person, portrait: '/images/portrait.png' }} />)
    expect(container.querySelector('[data-dot-portrait]')).not.toBeNull()
  })
})
