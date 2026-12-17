import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Button, Tile } from '@/components/ds'
import { WorkDetail } from '@/components/works/WorkDetail'
import { fixture } from './fixtures/profile'

// Apple color system (apple.com): neutrals ink #1d1d1f / muted-2 #6e6e73 / muted #86868b / fill-2 #d2d2d7 /
// fill #e8e8ed / surface #f5f5f7 / paper #fff / black; blue #0071e3 (buttons, focus), link #0066cc (text links).
// All colors come from tokens in app/globals.css. Content colors (company accents, cover colors) arrive via inline style.
const ROOTS = ['app', 'components/ds', 'components/home', 'components/works', 'components/about']
const PALETTE =
  'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose'
const BANNED: [string, RegExp][] = [
  ['arbitrary hex color', /\b(bg|text|ring|fill|stroke|from|to|via|outline|decoration|shadow)-\[#/],
  ['Tailwind palette color', new RegExp(`\\b(bg|text|ring|fill|stroke|from|to|via|outline|decoration)-(${PALETTE})-\\d`)],
]

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(f) ? [p] : []
  })
}

test('colors only from Apple tokens', () => {
  const hits: string[] = []
  for (const f of ROOTS.flatMap((r) => files(join(process.cwd(), r)))) {
    readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
      for (const [why, re] of BANNED) if (re.test(line)) hits.push(`${f.replace(process.cwd() + '/', '')}:${i + 1} ${why}`)
    })
  }
  expect(hits).toEqual([])
})

test('primary button is Apple blue, secondary is Apple fill gray, focus ring is blue', () => {
  render(
    <>
      <Button href={null}>Primary</Button>
      <Button href={null} variant="secondary">
        Secondary
      </Button>
    </>,
  )
  const primary = screen.getByRole('button', { name: 'Primary' })
  expect(primary).toHaveClass('bg-blue', 'text-paper', 'focus-visible:ring-blue')
  expect(screen.getByRole('button', { name: 'Secondary' })).toHaveClass('bg-fill', 'text-ink')
})

test('dark tile is Apple black', () => {
  render(<Tile tone="dark">x</Tile>)
  expect(screen.getByText('x')).toHaveClass('bg-black', 'text-surface')
})

test('text links are Apple link blue', () => {
  render(<WorkDetail work={fixture.works[0]} next={fixture.works[1]} />)
  expect(screen.getByRole('link', { name: new RegExp(fixture.works[1].title) })).toHaveClass('text-link')
})
