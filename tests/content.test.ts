import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { profile } from '@/content/profile'
import { validateProfile } from '@/lib/validate'
import type { Profile } from '@/content/types'
import { fixture } from './fixtures/profile'

// Live content: only shape/invariant checks here (it is a template; values change).
const inPublic = (p: string) => existsSync(join(process.cwd(), 'public', p))

test('live content is valid', () => {
  expect(validateProfile(profile, inPublic)).toEqual([])
})

const clone = (): Profile => structuredClone(fixture)

describe('validateProfile', () => {
  test('fixture is valid', () => {
    expect(validateProfile(fixture)).toEqual([])
  })

  test('detects duplicate slug', () => {
    const p = clone()
    p.works.push(structuredClone(p.works[0]))
    expect(validateProfile(p).join('\n')).toMatch(/duplicate slug/i)
  })

  test('detects homeSkill not in skills', () => {
    const p = clone()
    p.homeSkills.push('Nope')
    expect(validateProfile(p).join('\n')).toMatch(/homeSkills/)
  })

  test('detects end before start', () => {
    const p = clone()
    p.experience[0] = { ...p.experience[0], start: '2024-05', end: '2024-01' }
    expect(validateProfile(p).join('\n')).toMatch(/end before start/i)
  })

  test('detects bad YYYY-MM', () => {
    const p = clone()
    p.experience[0] = { ...p.experience[0], start: '2024-5' }
    expect(validateProfile(p).join('\n')).toMatch(/YYYY-MM/)
  })

  test('detects level out of range', () => {
    const p = clone()
    p.languages[0] = { ...p.languages[0], level: 1.2 }
    expect(validateProfile(p).join('\n')).toMatch(/level/)
  })

  test('detects phone-like string anywhere', () => {
    const p = clone()
    p.person.bio = 'call ' + '1'.repeat(10)
    expect(validateProfile(p).join('\n')).toMatch(/phone/i)
  })

  test('rejects remote image URLs (next/image has no remote hosts)', () => {
    const p = clone()
    p.person.portrait = 'https://drive.google.com/me.jpg'
    p.person.portraitBack = { src: 'https://x.com/back.png', alt: 'x' }
    p.works[0].cover = 'images/cover.jpg'
    const errors = validateProfile(p).join('\n')
    expect(errors).toMatch(/person\.portrait:.*must start with \//)
    expect(errors).toMatch(/person\.portraitBack\.src.*must start with \//)
    expect(errors).toMatch(/works\[0\]\.cover.*must start with \//)
  })

  test('reports image files missing from public/', () => {
    const p = clone()
    p.experience[0].logo = '/images/missing-logo.png'
    p.works[1].steps.did.image = '/images/missing-step.png'
    const errors = validateProfile(p, () => false).join('\n')
    expect(errors).toMatch(/experience\[0\]\.logo.*not found in public\//)
    expect(errors).toMatch(/works\[1\]\.steps\.did\.image.*not found in public\//)
  })

  test('language flag must be a known country code', () => {
    const p = clone()
    p.languages[0] = { ...p.languages[0], flag: 'ZZ' }
    expect(validateProfile(p).join('\n')).toMatch(/languages\[0\]\.flag/)
    p.languages[0] = { ...p.languages[0], flag: 'VN' }
    expect(validateProfile(p)).toEqual([])
  })

  test('checks education logo images too', () => {
    const p = clone()
    p.education[0] = { ...p.education[0], logo: '/images/logos/zz.png' }
    expect(validateProfile(p, () => false).join('\n')).toMatch(/education\[0\]\.logo.*not found in public\//)
  })

  test('present image files pass', () => {
    const p = clone()
    p.person.portrait = '/images/me.jpg'
    expect(validateProfile(p, () => true)).toEqual([])
  })
})
