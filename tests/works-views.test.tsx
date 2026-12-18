import { afterEach, describe, expect, test, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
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

  describe('tile board', () => {
    const size = () => screen.getAllByRole('listitem').map((li) => `${li.dataset.w}x${li.dataset.h}`)
    const hover = (x: number, y: number, pointerType = 'mouse') => {
      const board = screen.getByRole('list')
      board.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 }) as DOMRect
      fireEvent.pointerMove(board, { clientX: x, clientY: y, pointerType })
    }
    const motion = (reduce: boolean) =>
      vi.stubGlobal('matchMedia', (q: string) => ({ matches: reduce && q.includes('reduce'), media: q }))
    afterEach(() => {
      vi.restoreAllMocks()
      vi.unstubAllGlobals()
    })

    test('starts with the first work across the top', () => {
      render(<WorksGrid works={works} />)
      expect(size()).toEqual(['2x1', '1x1', '1x1'])
    })

    test('hovering a small card grows it, sideways or downwards at random, and it stays big after', () => {
      motion(false)
      const random = vi.spyOn(Math, 'random').mockReturnValue(0.1)
      render(<WorksGrid works={works} />)
      hover(10, 90)
      expect(size()).toEqual(['1x1', '2x1', '1x1'])
      random.mockReturnValue(0.9)
      hover(90, 10)
      expect(size()).toEqual(['1x1', '1x1', '1x2'])
      fireEvent.pointerLeave(screen.getByRole('list'))
      expect(size()).toEqual(['1x1', '1x1', '1x2'])
    })

    test('no background behind cards and no see-through hover', () => {
      const { container } = render(<WorksGrid works={works} />)
      for (const li of screen.getAllByRole('listitem')) expect(li.className).not.toMatch(/\bbg-/)
      expect(container.innerHTML).not.toMatch(/hover:opacity/)
    })

    test('a card that moves fades its title back in; one that stays keeps it', () => {
      motion(false)
      vi.spyOn(Math, 'random').mockReturnValue(0.9)
      render(<WorksGrid works={works} />)
      const fading = () => screen.getAllByRole('heading').map((h) => /fade-in/.test(h.parentElement!.className))
      expect(fading()).toEqual([false, false, false])
      hover(10, 90)
      expect(fading()).toEqual([true, true, false])
    })

    test('touch and reduced motion leave the board still', () => {
      motion(false)
      render(<WorksGrid works={works} />)
      hover(10, 90, 'touch')
      expect(size()).toEqual(['2x1', '1x1', '1x1'])
      motion(true)
      hover(10, 90)
      expect(size()).toEqual(['2x1', '1x1', '1x1'])
    })

    test('more than 3 works: every further 3 get their own board, leftovers a plain row', () => {
      const many = Array.from({ length: 8 }, (_, i) => ({ ...works[i % 3], slug: `w${i}` }))
      render(<WorksGrid works={many} />)
      expect(screen.getAllByRole('link')).toHaveLength(8)
      expect(screen.getAllByRole('list')).toHaveLength(3)
    })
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
