import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Marquee } from '@/components/ds'

const css = readFileSync('app/globals.css', 'utf8')

test('loops identical copies; only the first is exposed', () => {
  const { container } = render(<Marquee label="Tools" items={['a', 'b']} />)
  const lists = [...container.querySelectorAll('ul')]
  expect(lists.length).toBeGreaterThan(1)
  for (const l of lists) expect(l).toHaveTextContent('ab')
  expect(screen.getAllByRole('list')).toHaveLength(1)
  expect(screen.getByRole('list', { name: 'Tools' })).toBe(lists[0])
})

test('moves by exactly one copy, so the loop has no jump', () => {
  const { container } = render(<Marquee label="Tools" items={['a', 'b']} />)
  const n = container.querySelectorAll('ul').length
  expect(css).toMatch(new RegExp(`@keyframes marquee\\s*{\\s*to\\s*{\\s*transform:\\s*translateX\\(calc\\(-100% / ${n}\\)\\)`))
})

test('only moves when motion is allowed, pauses under the cursor; reduced motion wraps one copy', () => {
  const { container } = render(<Marquee label="Tools" items={['a', 'b']} />)
  const track = container.querySelector('[data-marquee-track]')!
  expect(track.className).toMatch(/motion-safe:animate-\[marquee_/)
  expect(track.className).toMatch(/group-hover\/marquee:paused/)
  const [first, ...rest] = container.querySelectorAll('ul')
  expect(first).toHaveClass('motion-reduce:flex-wrap')
  for (const l of rest) expect(l).toHaveClass('motion-reduce:hidden')
})
