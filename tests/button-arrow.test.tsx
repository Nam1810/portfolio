import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { Button } from '@/components/ds'

test('outgoing buttons: icon-library arrow that turns to the right on hover, not read out', () => {
  render(<Button href="https://example.com">LinkedIn</Button>)
  const link = screen.getByRole('link', { name: 'LinkedIn' })
  const arrow = link.querySelector('svg')!
  expect(link).toHaveClass('group/out')
  expect(arrow).toHaveAttribute('aria-hidden', 'true')
  expect(arrow).toHaveClass('motion-safe:group-hover/out:rotate-45')
})

test('site files and disabled buttons have no arrow', () => {
  const { container } = render(
    <>
      <Button href="/cv.pdf">CV</Button>
      <Button href={null}>Off</Button>
    </>,
  )
  expect(container.querySelector('svg')).toBeNull()
})
