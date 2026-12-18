import { describe, expect, test } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { WorkRows } from '@/components/works/WorkRows'
import { fixture as profile } from './fixtures/profile'

const works = profile.works

describe('WorkRows', () => {
  test('one link row per work with title, summary and metric only', () => {
    render(<WorkRows works={works} />)
    const links = screen.getAllByRole('link')
    expect(links).toHaveLength(works.length)
    expect(links[0]).toHaveAttribute('href', `/works/${works[0].slug}`)
    const row = within(links[0])
    expect(row.queryByText('01')).toBeNull()
    expect(row.queryByText(works[0].tag)).toBeNull()
    expect(row.getByText(works[0].title)).toBeInTheDocument()
    expect(row.getByText(works[0].summary)).toBeInTheDocument()
    expect(row.getByText(works[0].steps.result.bigNumber ?? works[0].coverFallback.text)).toBeInTheDocument()
  })

  test('hierarchy: two text styles only, title and metric share one, summary is the other', () => {
    render(<WorkRows works={works} />)
    const row = within(screen.getAllByRole('link')[0])
    const type = (t: string) => row.getByText(t).className.split(' ').filter((c) => /(^|:)(text-(?!right)|font-)/.test(c)).sort()
    const title = type(works[0].title)
    const metric = type(works[0].steps.result.bigNumber ?? works[0].coverFallback.text)
    expect(title).toContain('font-semibold')
    expect(metric).toEqual(title)
    expect(type(works[0].summary)).toEqual(['text-body', 'text-muted-2'])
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
