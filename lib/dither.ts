export interface DitherGrid {
  w: number
  h: number
  /** luminance per cell, 0 black – 1 white */
  lum: Float32Array
  /** alpha per cell, 0–1 */
  alpha: Float32Array
}

export interface Point {
  x: number
  y: number
}

/** Floyd–Steinberg dither → grid coords of dark cells. Transparent cells (alpha < 0.5) are skipped. */
export function ditherPoints({ w, h, lum, alpha }: DitherGrid): Point[] {
  const v = Float32Array.from(lum)
  const pts: Point[] = []
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      if (alpha[i] < 0.5) continue
      const old = v[i]
      const on = old < 0.5
      if (on) pts.push({ x, y })
      const err = old - (on ? 0 : 1)
      if (x + 1 < w) v[i + 1] += (err * 7) / 16
      if (y + 1 < h) {
        if (x > 0) v[i + w - 1] += (err * 3) / 16
        v[i + w] += (err * 5) / 16
        if (x + 1 < w) v[i + w + 1] += err / 16
      }
    }
  }
  return pts
}

/** True if (x, y) in a w×h box survives rounding its two bottom corners by radius r. */
export function inRoundedBottom(x: number, y: number, w: number, h: number, r: number): boolean {
  if (y < h - r) return true
  const cx = x < r ? r : x > w - r ? w - r : null
  if (cx === null) return true
  return (x - cx) ** 2 + (y - (h - r)) ** 2 <= r * r
}

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

/** Box around the visible (alpha ≥ 0.5) cells: a cut-out PNG may have transparent padding. */
export function opaqueBounds(alpha: Float32Array, w: number, h: number): Box | null {
  let x0 = w
  let x1 = -1
  let y0 = h
  let y1 = -1
  for (let i = 0; i < w * h; i++) {
    if (alpha[i] < 0.5) continue
    const x = i % w
    const y = (i - x) / w
    if (x < x0) x0 = x
    if (x > x1) x1 = x
    if (y < y0) y0 = y
    if (y > y1) y1 = y
  }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }
}

/**
 * Dot spacing and size in real screen pixels, always whole: fractions make the screen blur dots or draw a grid pattern.
 * Retina: 1.5px apart, 1px wide in CSS terms; normal screens: 2px and 1px (the finest they can show).
 */
export function dotGrid(dpr: number): { step: number; dot: number } {
  const step = Math.max(2, Math.round(1.5 * dpr))
  return { step, dot: Math.min(step - 1, Math.max(1, Math.round(1.1 * dpr))) }
}
