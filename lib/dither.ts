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
