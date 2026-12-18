import { afterEach, describe, expect, test, vi } from 'vitest'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { SkillDrop } from '@/components/home/SkillDrop'
import { clampToBox, escaped } from '@/lib/drag'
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

describe('clampToBox', () => {
  // a pill follows the pointer but can't be pulled through the walls or floor
  test('keeps a point inside the box', () => {
    expect(clampToBox(50, 60, 300, 200)).toEqual({ x: 50, y: 60 })
  })
  test('stops at every edge', () => {
    expect(clampToBox(-40, -10, 300, 200)).toEqual({ x: 0, y: 0 })
    expect(clampToBox(999, 999, 300, 200)).toEqual({ x: 300, y: 200 })
  })
})

describe('escaped', () => {
  // a pill crammed against a wall can be squeezed through it: detect, then put it back
  test('inside, or thrown above the open top → fine', () => {
    expect(escaped(150, 100, 300, 200, 24)).toBe(false)
    expect(escaped(150, -500, 300, 200, 24)).toBe(false)
  })
  test('centre closer to a side or the floor than its half height → escaped', () => {
    expect(escaped(10, 100, 300, 200, 24)).toBe(true)
    expect(escaped(295, 100, 300, 200, 24)).toBe(true)
    expect(escaped(150, 190, 300, 200, 24)).toBe(true)
  })
})

describe('SkillDrop', () => {
  test('box changes width (phone turned, window resized) → drops again into the new box', async () => {
    mockMotion(false)
    let resized = () => {}
    vi.stubGlobal('ResizeObserver', class {
      constructor(cb: () => void) {
        resized = cb
      }
      observe() {}
      disconnect() {}
    })
    const { container } = render(<SkillDrop skills={skills} label="Skills" />)
    const box = container.querySelector('[data-drop-box]')!
    const width = (w: number) => Object.defineProperty(box, 'clientWidth', { value: w, configurable: true })
    const first = screen.getAllByRole('listitem')[0]
    width(300)
    fireEvent.click(screen.getByRole('button', { name: 'Replay' }))
    await waitFor(() => expect(first.style.opacity).toBe('1'))
    act(() => resized())
    await new Promise((r) => setTimeout(r, 300))
    expect(first.style.opacity).toBe('1')
    width(700)
    act(() => resized())
    await waitFor(() => expect(first.style.opacity).toBe('0'), { interval: 5 })
  })

  test('pills can be grabbed; vertical swipes still scroll the page on touch', () => {
    mockMotion(false)
    render(<SkillDrop skills={skills} label="Skills" />)
    for (const li of screen.getAllByRole('listitem')) expect(li).toHaveClass('cursor-grab', 'touch-pan-y', 'select-none')
  })

  test('every skill is a real list item (readable without physics)', () => {
    mockMotion(false)
    render(<SkillDrop skills={skills} label="Skills" />)
    const list = screen.getByRole('list', { name: 'Skills and tools' })
    for (const s of skills) expect(list).toHaveTextContent(s)
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
  })

  test('heading with a replay button beside it', () => {
    mockMotion(false)
    render(<SkillDrop skills={skills} label="Skills and tool stack" />)
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Skills and tool stack')
    const btn = screen.getByRole('button', { name: 'Replay' })
    // hover = darker gray only, no circle behind
    expect(btn).toHaveClass('text-fill-2', 'hover:text-muted-2')
    expect(btn.className).not.toMatch(/\bbg-/)
  })

  test('reduced motion → no replay button', () => {
    mockMotion(true)
    render(<SkillDrop skills={skills} label="Skills and tool stack" />)
    expect(screen.queryByRole('button', { name: 'Replay' })).toBeNull()
  })

  test('reduced motion → static wrap, no physics box', () => {
    mockMotion(true)
    const { container } = render(<SkillDrop skills={skills} label="Skills" />)
    expect(container.querySelector('[data-drop-box]')).toBeNull()
  })

  test('motion allowed → invisible drop box', () => {
    mockMotion(false)
    const { container } = render(<SkillDrop skills={skills} label="Skills" />)
    const box = container.querySelector('[data-drop-box]')!
    expect(box.className).toMatch(/overflow-hidden/)
    expect(box.className).not.toMatch(/\bbg-|border/)
    // only a faint inset shadow hints at the box
    expect(box.className).toMatch(/shadow-\[inset_/)
  })
})
