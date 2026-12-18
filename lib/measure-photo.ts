import { join } from 'node:path'
import sharp from 'sharp'
import { fitPhoto, type PhotoFit } from './photo'

/** px wide: plenty to find the edges of a cut-out */
const SAMPLE = 200

/**
 * Server only. Finds the visible part of a photo in public/ once per build (dev: restart after replacing the file),
 * so the page is sent with the right card size instead of snapping to it after the photo loads.
 */
export async function measurePhoto(src: string): Promise<PhotoFit> {
  'use cache'
  const img = sharp(join(process.cwd(), 'public', src))
  const { width, height } = await img.metadata()
  const { data, info } = await img.resize(SAMPLE).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const alpha = Float32Array.from({ length: info.width * info.height }, (_, i) => data[i * info.channels + 3] / 255)
  return fitPhoto(alpha, info.width, info.height, width / height)
}
