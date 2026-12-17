import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'

const ROOTS = ['app', 'components/ds', 'components/home', 'components/works', 'components/about']
// border width utilities (border, border-2, border-t, md:border-x…) except border-0; divide-*; <hr>
const LINE = /(^|[\s"'`:])border(-[xytrbles])?(-(?!0\b)\d+)?(?=[\s"'`]|$)|\bdivide-|<hr\b/
// shadcn base reset sets border COLOR only
const ALLOWED = ['@apply border-border outline-ring/50;']

function files(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) return files(p)
    return /\.(tsx?|css)$/.test(p) ? [p] : []
  })
}

test('no border/divider lines in our code', () => {
  const hits: string[] = []
  for (const f of ROOTS.flatMap(files)) {
    readFileSync(f, 'utf8')
      .split('\n')
      .forEach((line, i) => {
        const t = line.trim()
        if (t.startsWith('//') || t.startsWith('*') || ALLOWED.some((a) => t.includes(a))) return
        if (LINE.test(line)) hits.push(`${f}:${i + 1}: ${t}`)
      })
  }
  expect(hits).toEqual([])
})

test('detector catches a border class', () => {
  expect(LINE.test('<div className="border rounded">')).toBe(true)
  expect(LINE.test('<div className="md:border-t-2">')).toBe(true)
  expect(LINE.test('<div className="border-0 border-transparent">')).toBe(false)
})
