import { afterEach, describe, expect, test, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SkillDrop } from '@/components/home/SkillDrop'
import { atBottom, passedMid } from '@/lib/scroll'

const skills = ['Incident Management', 'Dynamics 365', 'Jira/Ticket Tracking']

function mockMotion(reduce: boolean) {
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: reduce && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }))
}
afterEach(() => vi.unstubAllGlobals())

describe('passedMid', () => {
  // share of the section that has scrolled past the viewport's middle line
  test('0 before the section reaches mid screen', () => {
    expect(passedMid(800, 300, 1000)).toBe(0)
  })
  test('2/3 when two thirds are above mid screen', () => {
    expect(passedMid(300, 300, 1000)).toBeCloseTo(2 / 3)
  })
  test('atBottom: page scrolled to its end', () => {
    expect(atBottom(1100, 900, 2000)).toBe(true)
    expect(atBottom(500, 900, 2000)).toBe(false)
  })
  test('clamped to 1', () => {
    expect(passedMid(-500, 300, 1000)).toBe(1)
  })
})

describe('SkillDrop', () => {
  test('every skill is a real list item (readable without physics)', () => {
    mockMotion(false)
    render(<SkillDrop skills={skills} />)
    const list = screen.getByRole('list', { name: 'Skills and tools' })
    for (const s of skills) expect(list).toHaveTextContent(s)
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
  })

  test('reduced motion → static wrap, no physics box', () => {
    mockMotion(true)
    const { container } = render(<SkillDrop skills={skills} />)
    expect(container.querySelector('[data-drop-box]')).toBeNull()
  })

  test('motion allowed → invisible drop box', () => {
    mockMotion(false)
    const { container } = render(<SkillDrop skills={skills} />)
    const box = container.querySelector('[data-drop-box]')!
    expect(box.className).toMatch(/overflow-hidden/)
    expect(box.className).not.toMatch(/\bbg-|border/)
    // only a faint inset shadow hints at the box
    expect(box.className).toMatch(/shadow-\[inset_/)
  })
})
