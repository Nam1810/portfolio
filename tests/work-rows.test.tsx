import { describe, expect, test } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { WorkRows } from '@/components/works/WorkRows'
import { fixture as profile } from './fixtures/profile'

const works = profile.works

describe('WorkRows', () => {
  test('one link row per work, numbered, with title, tag and metric', () => {
    render(<WorkRows works={works} />)
    const links = screen.getAllByRole('link')
    expect(links).toHaveLength(works.length)
    expect(links[0]).toHaveAttribute('href', `/works/${works[0].slug}`)
    const row = within(links[0])
    expect(row.getByText('01')).toBeInTheDocument()
    expect(row.getByText(works[0].title)).toBeInTheDocument()
    expect(row.getByText(works[0].tag)).toBeInTheDocument()
    expect(row.getByText(works[0].steps.result.bigNumber ?? works[0].coverFallback.text)).toBeInTheDocument()
  })

  test('hover preview is decorative and holds one cover per work', () => {
    const { container } = render(<WorkRows works={works} />)
    const preview = container.querySelector('[data-preview]')!
    expect(preview).toHaveAttribute('aria-hidden', 'true')
    expect(preview.querySelectorAll('[data-preview-slide]')).toHaveLength(works.length)
  })

  test('slides crossfade: only the current one is visible', () => {
    const { container } = render(<WorkRows works={works} />)
    const slides = [...container.querySelectorAll<HTMLElement>('[data-preview-slide]')]
    expect(slides.map((s) => s.style.opacity)).toEqual(works.map((_, i) => (i === 0 ? '1' : '0')))
    expect(slides[0].className).toMatch(/transition-opacity/)
  })

  test('preview only on devices that hover', () => {
    const { container } = render(<WorkRows works={works} />)
    expect(container.querySelector('[data-preview]')!.className).toMatch(/hidden/)
    expect(container.querySelector('[data-preview]')!.className).toMatch(/\[@media\(hover:hover\)\]:block/)
  })
})
