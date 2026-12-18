import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'

// Repo-wide rules (AGENTS.md). Fix the code, not this file.
const tracked = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\n')
  .filter((f) => f && existsSync(f))
const text = tracked.filter((f) => /\.(tsx?|mjs|mts|css|md|json|ya?ml|svg|html|txt)$/.test(f) && f !== 'pnpm-lock.yaml')
const code = tracked.filter((f) => /^(app|components|lib|content|tests)\/.*\.tsx?$/.test(f) && f !== 'tests/repo-rules.test.ts')

const PHONE = /(?:\+?84|\b0)[ .-]?[35789]\d(?:[ .-]?\d){7}\b/
const INLINE_SVG = /<(svg|path)\b/
const RAW_UI = /from ['"](?:@\/|(?:\.\.?\/)+)(?:components\/)?ui\//
const SILENCED = /eslint-disable|@ts-(?:ignore|nocheck|expect-error)/
const SKIPPED = /\b(?:test|it|describe)\.(?:skip|only|todo)\b/

const hits = (files: string[], re: RegExp) =>
  files.flatMap((f) =>
    readFileSync(f, 'utf8')
      .split('\n')
      .flatMap((l, i) => (re.test(l) ? [`${f}:${i + 1}`] : [])),
  )

describe('repo rules', () => {
  test('no PDF (CVs contain a phone number)', () => {
    expect(tracked.filter((f) => /\.pdf$/i.test(f))).toEqual([])
  })
  test('no phone number in any text file', () => {
    expect(hits(text, PHONE)).toEqual([])
  })
  test('no hand-drawn icons: use lucide-react, @heroicons/react or country-flag-icons', () => {
    const ours = code.filter((f) => /^(app|components)\//.test(f))
    expect(hits(ours, INLINE_SVG)).toEqual([])
    expect(tracked.filter((f) => f.endsWith('.svg') && !f.startsWith('public/images/logos/'))).toEqual([])
  })
  test('raw shadcn (components/ui) is imported only by components/ds', () => {
    const outside = code.filter((f) => /^(app|components|lib)\//.test(f) && !/^components\/(ds|ui)\//.test(f))
    expect(hits(outside, RAW_UI)).toEqual([])
  })
  test('components live in a folder under components/', () => {
    const loose = readdirSync('components', { withFileTypes: true }).filter((d) => d.isFile() && /\.tsx?$/.test(d.name))
    expect(loose.map((d) => d.name)).toEqual([])
  })
  test('checks are not silenced', () => {
    expect(hits(code, SILENCED)).toEqual([])
    expect(hits(code, SKIPPED)).toEqual([])
  })
})

test('detectors catch violations', () => {
  expect(PHONE.test('09' + '1'.repeat(8))).toBe(true)
  expect(PHONE.test('(+84) '.replace(/[()]/g, '') + '911 111 111')).toBe(true)
  expect(PHONE.test('2023-09 – 2025-08')).toBe(false)
  expect(INLINE_SVG.test('<svg viewBox="0 0 1 1">')).toBe(true)
  expect(RAW_UI.test("import { Badge } from '@/components/ui/badge'")).toBe(true)
  expect(SILENCED.test('// eslint-disable-next-line')).toBe(true)
  expect(SKIPPED.test("test.skip('x')")).toBe(true)
})
