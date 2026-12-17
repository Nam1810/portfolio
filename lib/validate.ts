import type { Profile } from '@/content/types'

const YM = /^\d{4}-(0[1-9]|1[0-2])$/
const PHONE = /\+?\d[\d\s().-]{7,}\d/
// keys whose values are dates/colors, not free text
const SKIP_KEYS = new Set(['start', 'end', 'dates', 'accent', 'color', 'year', 'level'])

function collectStrings(value: unknown, key: string, out: string[]) {
  if (SKIP_KEYS.has(key)) return
  if (typeof value === 'string') out.push(value)
  else if (Array.isArray(value)) value.forEach((v) => collectStrings(v, key, out))
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) collectStrings(v, k, out)
  }
}

/** Returns a list of problems; [] = valid. */
export function validateProfile(p: Profile): string[] {
  const errors: string[] = []

  const seen = new Set<string>()
  for (const w of p.works) {
    if (seen.has(w.slug)) errors.push(`duplicate slug: ${w.slug}`)
    seen.add(w.slug)
  }

  for (const s of p.homeSkills) {
    if (!p.skills.includes(s)) errors.push(`homeSkills entry not in skills: ${s}`)
  }

  for (const e of p.experience) {
    if (!YM.test(e.start)) errors.push(`${e.company}: start must be YYYY-MM`)
    if (e.end !== null && !YM.test(e.end)) errors.push(`${e.company}: end must be YYYY-MM or null`)
    if (e.end !== null && YM.test(e.start) && YM.test(e.end) && e.end < e.start) {
      errors.push(`${e.company}: end before start`)
    }
  }

  for (const l of p.languages) {
    if (!(l.level >= 0 && l.level <= 1)) errors.push(`${l.name}: level must be 0–1`)
  }

  const strings: string[] = []
  collectStrings(p, '', strings)
  for (const s of strings) {
    if (PHONE.test(s)) errors.push(`phone-like string not allowed: "${s}"`)
  }

  return errors
}
