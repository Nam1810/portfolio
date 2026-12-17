import { describe, expect, test, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

const pathname = vi.hoisted(() => ({ value: '/' }))
vi.mock('next/navigation', () => ({ usePathname: () => pathname.value }))

import { Button, Cover, Nav, Pill, Portrait } from '@/components/ds'

// border WIDTH utilities (border, border-2, border-t, border-x-4…); colors like border-transparent are fine
const BORDER_WIDTH = /(^|\s|:)border(-[xytrbles])?(-(?!0\b)\d+)?(?=\s|$)/

describe('Button', () => {
  test('no href → disabled <button>, no link (link not there yet)', () => {
    render(<Button>Download CV</Button>)
    const btn = screen.getByRole('button', { name: 'Download CV' })
    expect(btn).toHaveAttribute('type', 'button')
    expect(btn).toBeDisabled()
    expect(screen.queryByRole('link')).toBeNull()
    expect(() => fireEvent.click(btn)).not.toThrow()
  })

  test('null href → disabled <button>', () => {
    render(<Button href={null}>Download CV</Button>)
    expect(screen.getByRole('button', { name: 'Download CV' })).toBeDisabled()
  })

  test('external href → new tab link', () => {
    render(<Button href="https://x.test">LinkedIn</Button>)
    const link = screen.getByRole('link', { name: /LinkedIn/ })
    expect(link).toHaveAttribute('href', 'https://x.test')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link.getAttribute('rel')).toContain('noopener')
  })

  test('mailto href → same-tab link', () => {
    render(<Button href="mailto:a@b.c">Email</Button>)
    const link = screen.getByRole('link', { name: /Email/ })
    expect(link).toHaveAttribute('href', 'mailto:a@b.c')
    expect(link).not.toHaveAttribute('target')
  })

  test('has no border width class', () => {
    render(<Button>X</Button>)
    expect(screen.getByRole('button').className).not.toMatch(BORDER_WIDTH)
  })
})

describe('Pill', () => {
  test('renders text with no border width class', () => {
    render(<Pill>Jira</Pill>)
    expect(screen.getByText('Jira').className).not.toMatch(BORDER_WIDTH)
  })
})

describe('Cover', () => {
  const fallback = { text: '−20%', color: '#0b3b4a' }

  test('no image → fallback text, labelled, no <img>', () => {
    const { container } = render(<Cover alt="SOPs cover" fallback={fallback} />)
    expect(screen.getByText('−20%')).toBeInTheDocument()
    expect(screen.getByLabelText('SOPs cover')).toBeInTheDocument()
    expect(container.querySelector('img')).toBeNull()
  })

  test('with image → <img>', () => {
    const { container } = render(<Cover alt="SOPs cover" image="/images/x.jpg" fallback={fallback} />)
    expect(container.querySelector('img')).not.toBeNull()
  })
})

describe('Portrait', () => {
  test('placeholder shows initials, not an empty gradient', () => {
    render(<Portrait src={null} alt="Portrait of Nam" initials="N" />)
    expect(screen.getByRole('img', { name: 'Portrait of Nam' })).toHaveTextContent('N')
  })

  test('null src → labelled placeholder, no <img>', () => {
    const { container } = render(<Portrait src={null} alt="Portrait of Nam" />)
    expect(screen.getByRole('img', { name: 'Portrait of Nam' })).toBeInTheDocument()
    expect(container.querySelector('img')).toBeNull()
  })
})

describe('Nav', () => {
  test('no "Home" link: the name links home', () => {
    pathname.value = '/works'
    render(<Nav shortName="Nam" />)
    expect(screen.queryByRole('link', { name: 'Home' })).toBeNull()
    expect(screen.getByRole('link', { name: 'Nam' })).toHaveAttribute('href', '/')
    expect(screen.getAllByRole('link').map((a) => a.textContent)).toEqual(['Nam', 'Works', 'About'])
  })

  test('works sub-route marks Works active, not the name', () => {
    pathname.value = '/works/abc'
    render(<Nav shortName="Nam" />)
    expect(screen.getByRole('link', { name: 'Works' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Nam' })).not.toHaveAttribute('aria-current')
  })

  test('root marks the name as current page', () => {
    pathname.value = '/'
    render(<Nav shortName="Nam" />)
    expect(screen.getByRole('link', { name: 'Nam' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'About' })).not.toHaveAttribute('aria-current')
  })
})
