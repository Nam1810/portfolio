import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DotPortrait } from '@/components/ds'
import { Hero } from '@/components/home/Hero'
import { fixture as profile } from './fixtures/profile'

beforeAll(() => {
  // jsdom has no canvas
  HTMLCanvasElement.prototype.getContext = (() => null) as never
})

afterEach(() => vi.unstubAllGlobals())

describe('DotPortrait', () => {
  test('box with no size (page hidden or not laid out) → no pixel read, no crash', () => {
    const getImageData = vi.fn()
    const spy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage() {}, getImageData } as never)
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
    let load = () => {}
    vi.stubGlobal('Image', class {
      naturalWidth = 400
      naturalHeight = 500
      src = ''
      set onload(f: () => void) {
        load = f
      }
    })
    render(<DotPortrait src="/images/portrait.png" alt="Portrait of Nam" initials="N" />)
    expect(() => load()).not.toThrow()
    expect(getImageData).not.toHaveBeenCalled()
    spy.mockRestore()
  })

  test('photo that loads after the portrait is gone draws nothing', () => {
    const images: { onload: (() => void) | null }[] = []
    const getImageData = vi.fn()
    const spy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage() {}, getImageData } as never)
    vi.stubGlobal('Image', class {
      onload: (() => void) | null = null
      constructor() {
        images.push(this)
      }
    })
    const { unmount } = render(<DotPortrait src="/images/portrait.png" alt="Portrait of Nam" initials="N" />)
    expect(images[0].onload).toBeTypeOf('function')
    unmount()
    expect(images[0].onload).toBeNull()
    spy.mockRestore()
  })

  test('labelled image, canvas hidden from AT', () => {
    const { container } = render(<DotPortrait src="/images/portrait.png" alt="Portrait of Nam" initials="N" />)
    expect(screen.getByRole('img', { name: 'Portrait of Nam' })).toBeInTheDocument()
    expect(container.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true')
  })

  test('no photo → initials placeholder, no canvas', () => {
    const { container } = render(<DotPortrait src={null} alt="Portrait of Nam" initials="N" />)
    expect(screen.getByRole('img', { name: 'Portrait of Nam' })).toHaveTextContent('N')
    expect(container.querySelector('canvas')).toBeNull()
  })

  test('hero: portrait comes before the text (image left, text right)', () => {
    const { container } = render(<Hero person={{ ...profile.person, portrait: '/images/portrait.png' }} />)
    const img = container.querySelector('[data-dot-portrait]')!
    const h1 = container.querySelector('h1')!
    expect(img.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  test('hero uses the dot portrait when a photo is set', () => {
    const { container } = render(<Hero person={{ ...profile.person, portrait: '/images/portrait.png' }} />)
    expect(container.querySelector('[data-dot-portrait]')).not.toBeNull()
  })
})
