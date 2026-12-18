import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { AboutView } from '@/components/about/AboutView'
import { fixture as profile } from './fixtures/profile'

const experience = profile.experience.map((e, i) => (i === 0 ? { ...e, details: ['Point one', 'Point two'] } : e))

test('entry with details: button opens and closes them', () => {
  render(<AboutView profile={{ ...profile, experience }} />)
  const button = screen.getByRole('button', { name: 'More about FPT Software' })
  const panel = document.getElementById(button.getAttribute('aria-controls')!)!
  expect(panel).toHaveTextContent('Point onePoint two')
  expect(button).toHaveAttribute('aria-expanded', 'false')
  expect(panel).toHaveAttribute('inert')
  fireEvent.click(button)
  expect(button).toHaveAttribute('aria-expanded', 'true')
  expect(panel).not.toHaveAttribute('inert')
  fireEvent.click(button)
  expect(button).toHaveAttribute('aria-expanded', 'false')
})

test('details are body text', () => {
  render(<AboutView profile={{ ...profile, experience }} />)
  expect(screen.getByText('Point one').closest('.text-body')).not.toBeNull()
})

test('no details → no button', () => {
  render(<AboutView profile={{ ...profile, experience }} />)
  expect(screen.getAllByRole('button', { name: /^More about/ })).toHaveLength(1)
})

test('education entries can have details too', () => {
  const education = profile.education.map((e) => ({ ...e, details: ['Thesis'] }))
  render(<AboutView profile={{ ...profile, education }} />)
  expect(screen.getByRole('button', { name: 'More about FPT University' })).toBeInTheDocument()
})
