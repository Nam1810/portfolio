import { describe, expect, test } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { fixture as profile } from './fixtures/profile'
import { AboutView } from '@/components/about/AboutView'

describe('AboutView', () => {
  test('greeting uses short name', () => {
    render(<AboutView profile={profile} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^Hi, I’m Nam$/)
  })

  test('intro: H3-sized greeting, body-text bio, no "About me" label', () => {
    render(<AboutView profile={profile} />)
    expect(screen.queryByText('About me')).toBeNull()
    expect(screen.getByRole('heading', { level: 1 })).toHaveClass('text-eyebrow', 'md:text-subhead')
    expect(screen.getByText(profile.person.bio)).toHaveClass('text-body')
  })

  test('language flag from the icon library, by country code, hidden from AT', () => {
    const languages = profile.languages.map((l, i) => (i === 0 ? { ...l, flag: 'VN' } : l))
    const { container } = render(<AboutView profile={{ ...profile, languages }} />)
    const flags = container.querySelectorAll('[data-flag]')
    expect(flags).toHaveLength(1)
    expect(flags[0].tagName.toLowerCase()).toBe('svg')
    expect(flags[0]).toHaveAttribute('aria-hidden', 'true')
  })

  test('education logo shown when set', () => {
    const education = profile.education.map((e, i) => (i === 0 ? { ...e, logo: '/images/logos/x.png' } : e))
    const { container } = render(<AboutView profile={{ ...profile, education }} />)
    expect(container.querySelectorAll('ol[aria-label="Education"] img[data-logo]')).toHaveLength(1)
  })

  test('all technical and soft skills shown', () => {
    render(<AboutView profile={profile} />)
    // the strip repeats itself to loop, but is read out once
    const list = screen.getByRole('list', { name: 'Skills and tools' })
    expect(within(list).getAllByRole('listitem').map((li) => li.textContent)).toEqual([...profile.skills, ...profile.softSkills])
    expect(screen.queryByText('What I work with')).toBeNull()
  })

  test('languages say hi in their own language, with name and level under each, no bars', () => {
    render(<AboutView profile={profile} />)
    expect(screen.queryByRole('progressbar')).toBeNull()
    for (const l of profile.languages) {
      const hi = screen.getByRole('button', { name: l.hello.text })
      expect(hi).toHaveAttribute('lang', l.hello.lang)
      expect(hi).toHaveAccessibleDescription(l.hello.bubble)
      expect(screen.getByText(l.name)).toBeInTheDocument()
      expect(screen.getByText(l.levelLabel)).toBeInTheDocument()
    }
  })

  test('education: one vertical timeline, each stop with its date, title and subtitle', () => {
    render(<AboutView profile={profile} />)
    const list = screen.getByRole('list', { name: 'Education' })
    expect(list.tagName).toBe('OL')
    expect(list).toHaveClass('flex-col')
    expect(list.className).not.toMatch(/grid-cols/)
    const stops = within(list).getAllByRole('listitem')
    expect(stops).toHaveLength(profile.education.length)
    profile.education.forEach((e, i) => {
      for (const text of [e.dates, e.title, e.subtitle]) expect(within(stops[i]).getByText(text)).toBeInTheDocument()
    })
  })

  test('education: a dot per stop, joined by a line that starts at the first dot and ends at the last', () => {
    const { container } = render(<AboutView profile={profile} />)
    const stops = [...container.querySelectorAll('ol[aria-label="Education"] > li')]
    expect(stops.map((li) => li.querySelectorAll('[data-dot]').length)).toEqual([1, 1, 1])
    expect(stops.map((li) => !!li.querySelector('[data-line="up"]'))).toEqual([false, true, true])
    expect(stops.map((li) => !!li.querySelector('[data-line="down"]'))).toEqual([true, true, false])
  })

  test('experience: same timeline, by date, with years, role and place', () => {
    const experience = [...profile.experience].reverse()
    render(<AboutView profile={{ ...profile, experience }} />)
    const stops = within(screen.getByRole('list', { name: 'Experience' })).getAllByRole('listitem')
    expect(stops.map((li) => within(li).getByText(/^(FPT Software|Concentrix|AvePoint)$/).textContent)).toEqual(['FPT Software', 'Concentrix', 'AvePoint'])
    expect(within(stops[0]).getByText('2022')).toBeInTheDocument()
    expect(within(stops[1]).getByText('2023 – 2025')).toBeInTheDocument()
    expect(within(stops[1]).getByText('Technical Solutions Specialist · Kuala Lumpur')).toBeInTheDocument()
    expect(within(stops[2]).getByText('2026 – Now')).toBeInTheDocument()
  })

  test('only the current job has the live green dot, also said to screen readers', () => {
    const { container } = render(<AboutView profile={profile} />)
    const dots = [...container.querySelectorAll('[data-dot]')]
    expect(dots.map((d) => d.classList.contains('bg-live'))).toEqual([false, false, true, false, false, false])
    expect(screen.getAllByText('Current role')).toHaveLength(1)
  })

  test('sections in order: Experience, Education, Languages', () => {
    render(<AboutView profile={profile} />)
    const labels = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(labels).toEqual(['Experience', 'Education', 'Languages'])
  })

  test('Download CV is a disabled button while cvUrl is null', () => {
    render(<AboutView profile={profile} />)
    expect(screen.getByRole('button', { name: 'Download CV' })).toBeDisabled()
    expect(screen.queryByRole('link', { name: /Download CV/ })).toBeNull()
  })

  test('Download CV becomes a link when cvUrl is set', () => {
    const p = { ...profile, person: { ...profile.person, cvUrl: 'https://drive.google.com/file/x' } }
    render(<AboutView profile={p} />)
    expect(screen.getByRole('link', { name: /Download CV/ })).toHaveAttribute('href', 'https://drive.google.com/file/x')
  })

  test('Email is a labelled mailto button, address not shown', () => {
    render(<AboutView profile={profile} />)
    expect(screen.getByRole('link', { name: /^Email/ })).toHaveAttribute('href', `mailto:${profile.person.email}`)
    expect(screen.queryByText(profile.person.email, { exact: false })).toBeNull()
  })

  test('LinkedIn is a labelled new-tab button, URL not shown', () => {
    render(<AboutView profile={profile} />)
    const link = screen.getByRole('link', { name: /^LinkedIn/ })
    expect(link).toHaveAttribute('href', profile.person.linkedin)
    expect(link).toHaveAttribute('target', '_blank')
    expect(screen.queryByText(/linkedin\.com/)).toBeNull()
  })
})

test('no flag emoji', () => {
  const { container } = render(<AboutView profile={profile} />)
  expect(container.textContent).not.toMatch(/\p{Regional_Indicator}/u)
})
