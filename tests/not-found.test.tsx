import { expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import NotFound from '@/app/not-found'

test('404 page: big 404, one line, button home', () => {
  render(<NotFound />)
  expect(screen.getByText('404')).toBeInTheDocument()
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^This page isn’t here$/)
  expect(screen.getByRole('link', { name: 'Back to Home' })).toHaveAttribute('href', '/')
})
