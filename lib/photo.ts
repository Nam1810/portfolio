import type { Box } from './dither'

/** corner radius of portraits, as a share of the visible width (home dots and About photo) */
export const PHOTO_CORNER = 0.14

const pct = (n: number) => `${(n * 100).toFixed(2)}%`

/** clip-path for a w×h photo: sides and bottom cut to its visible area, bottom two corners rounded. Top left open: hair fades out softly. */
export function roundedPhotoClip(b: Box, w: number, h: number): string {
  const r = b.w * PHOTO_CORNER
  const rx = pct(r / w)
  const ry = pct(r / h)
  const inset = [0, 1 - (b.x + b.w) / w, 1 - (b.y + b.h) / h, b.x / w].map(pct).join(' ')
  return `inset(${inset} round 0 0 ${rx} ${rx} / 0 0 ${ry} ${ry})`
}
