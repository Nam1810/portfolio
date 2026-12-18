import type { CSSProperties } from 'react'
import { opaqueBounds, type Box } from './dither'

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

export interface PhotoFit {
  /** width / height of the file */
  ratio: number
  clip?: string
  /** visible part, for <Tilt> */
  area?: CSSProperties
  /** the card: as wide as the visible part, up to the top of the photo */
  card?: CSSProperties
  /** middle of that card: the coin turns around it, so both sides land in the same place */
  axis?: string
}

/** Where the visible part of a photo sits, as CSS, from its w×h alpha samples. */
export function fitPhoto(alpha: Float32Array, w: number, h: number, ratio: number): PhotoFit {
  const b = opaqueBounds(alpha, w, h)
  if (!b) return { ratio }
  const p = (n: number) => `${n * 100}%`
  // same corners as the photo's own clip
  const borderRadius = `${p(PHOTO_CORNER)} / ${p((PHOTO_CORNER * b.w) / (b.y + b.h))}`
  return {
    ratio,
    clip: roundedPhotoClip(b, w, h),
    area: { left: p(b.x / w), top: p(b.y / h), width: p(b.w / w), height: p(b.h / h) },
    card: { left: p(b.x / w), top: 0, width: p(b.w / w), height: p((b.y + b.h) / h), borderRadius },
    axis: `${p((b.x + b.w / 2) / w)} ${p((b.y + b.h) / h / 2)}`,
  }
}

/** `--photo-left`: the photo's own empty left side, so a layout can pull it out. */
export const photoLeft = (fit?: PhotoFit) => ({ '--photo-left': fit?.card?.left ?? '0%' }) as CSSProperties
