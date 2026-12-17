import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'

// Apple type system (apple.com): weights 400 + 600 only; sizes only from tokens in app/globals.css
// (text-hero, text-headline, text-subhead, text-eyebrow, text-intro, text-body, text-body-sm, text-caption; -sm variants below md).
// Tracking and line-height come with the token, never per element.
const ROOTS = ['app', 'components/ds', 'components/home', 'components/works', 'components/about']
const BANNED: [string, RegExp][] = [
  ['weight not 400/600', /\bfont-(thin|extralight|light|medium|bold|extrabold|black)\b/],
  ['Tailwind default size', /\btext-(xs|sm|base|lg|\d?xl)\b/],
  ['arbitrary size', /\btext-\[\d/],
  ['per-element tracking', /\btracking-/],
  ['per-element line height', /\bleading-/],
]

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(f) ? [p] : []
  })
}

test('only Apple type tokens and weights 400/600', () => {
  const hits: string[] = []
  for (const f of ROOTS.flatMap((r) => files(join(process.cwd(), r)))) {
    readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
      for (const [why, re] of BANNED) if (re.test(line)) hits.push(`${f.replace(process.cwd() + '/', '')}:${i + 1} ${why}`)
    })
  }
  expect(hits).toEqual([])
})

test('cn treats Apple size tokens as font sizes (kept next to colors, override shadcn sizes)', async () => {
  const { cn } = await import('@/lib/utils')
  const out = cn('text-sm text-xs', 'text-body text-paper', 'md:text-sm md:text-headline').split(' ')
  expect(out).toEqual(expect.arrayContaining(['text-body', 'text-paper', 'md:text-headline']))
  expect(out).not.toContain('text-sm')
  expect(out).not.toContain('text-xs')
  expect(out).not.toContain('md:text-sm')
})

test('ds Button and Pill render Apple sizes, not shadcn defaults', async () => {
  const { render } = await import('@testing-library/react')
  const { Button, Pill } = await import('@/components/ds')
  const { getByRole, getByText } = render(
    <>
      <Button href={null}>Go</Button>
      <Pill>Tag</Pill>
    </>,
  )
  expect(getByRole('button', { name: 'Go' })).toHaveClass('text-body')
  expect(getByRole('button', { name: 'Go' })).not.toHaveClass('text-sm')
  expect(getByText('Tag')).toHaveClass('text-body-sm')
  expect(getByText('Tag')).not.toHaveClass('text-xs')
})

test('shadcn files use the configured cn (lib/utils), not the stock "cn" package', () => {
  const dir = join(process.cwd(), 'components/ui')
  const bad = readdirSync(dir).filter((f) => /from ["']cn["']/.test(readFileSync(join(dir, f), 'utf8')))
  expect(bad).toEqual([])
})
