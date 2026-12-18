// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { describe, expect, test } from 'vitest'
import { Portrait } from '@/components/ds'
import { measurePhoto } from '@/lib/measure-photo'
import { fitPhoto } from '@/lib/photo'

describe('photo fit, known before the page is sent', () => {
  // 4×4 photo, visible in columns 1–2, rows 1–3
  const alpha = Float32Array.from([0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0])

  test('card: as wide as the visible part, from the top of the photo', () => {
    const fit = fitPhoto(alpha, 4, 4, 1)
    expect(fit.ratio).toBe(1)
    expect(fit.card).toMatchObject({ left: '25%', top: 0, width: '50%', height: '100%' })
    expect(fit.axis).toBe('50% 50%')
  })

  test('nothing visible → only the proportions', () => {
    expect(fitPhoto(new Float32Array(16), 4, 4, 1)).toEqual({ ratio: 1 })
  })

  test('measures a real file in public/', async () => {
    const fit = await measurePhoto('/images/portrait.webp')
    expect(fit.ratio).toBeCloseTo(327 / 348)
    expect(fit.card).toBeDefined()
  })

  test('the first HTML already has the final card size: nothing to snap into place', async () => {
    const fit = await measurePhoto('/images/portrait.webp')
    const html = renderToString(<Portrait src="/images/portrait.webp" alt="Nam" back={{ src: '/images/portrait-back.png', alt: 'x' }} fit={fit} />)
    expect(html.split(`width:${fit.card!.width}`).length - 1).toBeGreaterThanOrEqual(3) // both cards + button
    expect(html).toContain(`aspect-ratio:${fit.ratio}`)
  })
})
