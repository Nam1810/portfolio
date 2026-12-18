import { describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import { fixture as profile } from './fixtures/profile'
import { WorksGrid } from '@/components/works/WorksGrid'
import { WorkDetail } from '@/components/works/WorkDetail'

const works = profile.works

describe('WorksGrid', () => {
  test('one link per work to its page', () => {
    render(<WorksGrid works={works} />)
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'))
    expect(hrefs).toEqual(works.map((w) => `/works/${w.slug}`))
  })

  test('equal cards, none featured: 1-up, 2-up, then 3-up', () => {
    const { container } = render(<WorksGrid works={works} />)
    expect(screen.getByRole('list')).toHaveClass('grid-cols-1', 'md:grid-cols-2', 'lg:grid-cols-3')
    const covers = [...container.querySelectorAll('[role="img"]')].map((c) => c.className.replace(/text-\S+/g, ''))
    expect(covers).toHaveLength(works.length)
    expect(new Set(covers).size).toBe(1)
    for (const li of screen.getAllByRole('listitem')) expect(li.className).not.toMatch(/col-span/)
  })

  test('no summaries on the index', () => {
    render(<WorksGrid works={works} />)
    expect(screen.queryByText(works[0].summary)).toBeNull()
  })
})

describe('WorkDetail', () => {
  test('facts, steps, big number, next link', () => {
    render(<WorkDetail work={works[0]} next={works[1]} />)
    for (const label of ['Role', 'Team', 'Tools', 'Result', 'Problem', 'What I did']) {
      expect(screen.getAllByText(label).length).toBeGreaterThan(0)
    }
    expect(screen.getByText(works[0].facts.team)).toBeInTheDocument()
    expect(screen.getByText(works[0].steps.problem.text)).toBeInTheDocument()
    expect(screen.getAllByText('−20%').length).toBeGreaterThan(0)
    expect(screen.getByRole('link', { name: new RegExp(works[1].title) })).toHaveAttribute(
      'href',
      `/works/${works[1].slug}`,
    )
  })

  test('title and company · year', () => {
    render(<WorkDetail work={works[0]} next={null} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(works[0].title)
    expect(screen.getByText(`${works[0].company} · ${works[0].year}`)).toBeInTheDocument()
  })

  test('no next → no "Next work"', () => {
    render(<WorkDetail work={works[0]} next={null} />)
    expect(screen.queryByText('Next work')).toBeNull()
  })
})

describe('unslop polish', () => {
  test('steps without an image render no empty media tile', () => {
    const { container } = render(<WorkDetail work={works[0]} next={null} />)
    // only the result step has media (its big number)
    expect(container.querySelectorAll('[data-step-media]')).toHaveLength(1)
  })

  test('work tag is quiet text, not a pill', () => {
    render(<WorksGrid works={works} />)
    expect(screen.getByText(works[0].tag).closest('[data-slot="badge"]')).toBeNull()
  })
})
