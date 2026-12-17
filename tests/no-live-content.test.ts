import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'

// Live content changes often (template). Only content.test.ts may read it, and only
// to run validateProfile + generic invariants. Everything else uses tests/fixtures/profile.
const ALLOWED = new Set(['content.test.ts', 'no-live-content.test.ts'])

test('only content.test.ts imports live content', () => {
  const dir = join(process.cwd(), 'tests')
  const offenders = readdirSync(dir)
    .filter((f) => /\.test\.tsx?$/.test(f) && !ALLOWED.has(f))
    .filter((f) => readFileSync(join(dir, f), 'utf8').includes('@/content/profile'))
  expect(offenders).toEqual([])
})
