import { hasFlag } from 'country-flag-icons'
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

/** Every image field, labelled by its path in the profile. */
function imageFields(p: Profile): [string, string | null | undefined][] {
  const out: [string, string | null | undefined][] = [
    ['person.portrait', p.person.portrait],
    ['person.portraitBack.src', p.person.portraitBack?.src],
  ]
  p.experience.forEach((e, i) => out.push([`experience[${i}].logo`, e.logo]))
  p.education.forEach((e, i) => out.push([`education[${i}].logo`, e.logo]))
  p.works.forEach((w, i) => {
    out.push([`works[${i}].cover`, w.cover])
    for (const k of ['problem', 'did', 'result'] as const) {
      out.push([`works[${i}].steps.${k}.image`, w.steps[k].image])
    }
  })
  return out
}

/**
 * Returns a list of problems; [] = valid.
 * assetExists: optional checker for '/images/x' paths under public/ (node-only callers pass fs).
 */
export function validateProfile(p: Profile, assetExists?: (path: string) => boolean): string[] {
  const errors: string[] = []

  for (const [field, src] of imageFields(p)) {
    if (src == null) continue
    if (!src.startsWith('/')) errors.push(`${field}: "${src}" must start with / (file in public/)`)
    else if (assetExists && !assetExists(src)) errors.push(`${field}: "${src}" not found in public/`)
  }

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

  for (const [i, l] of p.languages.entries()) {
    if (!(l.level >= 0 && l.level <= 1)) errors.push(`${l.name}: level must be 0–1`)
    if (l.flag !== undefined && !hasFlag(l.flag)) errors.push(`languages[${i}].flag: "${l.flag}" is not a known country code`)
  }

  const strings: string[] = []
  collectStrings(p, '', strings)
  for (const s of strings) {
    if (PHONE.test(s)) errors.push(`phone-like string not allowed: "${s}"`)
  }

  return errors
}
