import { describe, expect, test } from 'vitest'
import { profile } from '@/content/profile'
import { validateProfile } from '@/lib/validate'
import type { Profile } from '@/content/types'

const clone = (): Profile => structuredClone(profile)

describe('validateProfile', () => {
  test('profile is valid', () => {
    expect(validateProfile(profile)).toEqual([])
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
})

describe('profile data matches CV', () => {
  test('experience dates, stored chronologically', () => {
    expect(profile.experience.map((e) => [e.shortName, e.start, e.end])).toEqual([
      ['FPT Software', '2022-01', '2022-04'],
      ['Concentrix', '2023-09', '2025-08'],
      ['AvePoint', '2026-03', null],
    ])
  })

  test('contact defaults', () => {
    expect(profile.person.cvUrl).toBeNull()
    expect(profile.person.linkedin).toBe('https://www.linkedin.com/in/nam-nguyen-dn')
    expect(profile.person.role).toBe('Technical Support Engineer')
  })

  test('three placeholder works', () => {
    expect(profile.works).toHaveLength(3)
    expect(profile.works.every((w) => w.placeholder)).toBe(true)
  })
})
