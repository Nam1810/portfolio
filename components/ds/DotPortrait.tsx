'use client'

import { useEffect, useRef } from 'react'
import { ditherPoints, dotGrid, inRoundedBottom, opaqueBounds } from '@/lib/dither'
import { PHOTO_CORNER } from '@/lib/photo'
import { cn } from '@/lib/utils'
import { Portrait } from './Portrait'

interface DotPortraitProps {
  src: string | null
  alt: string
  initials?: string
  className?: string
}

/** cursor push radius, CSS px */
const RADIUS = 56
const PUSH = 3
const SHARPEN = 2.5
const CONTRAST = 1.6
const GAMMA = 1.3
const SPRING = 0.06
const DAMP = 0.86

/** Photo as dithered dots that scatter from the cursor and spring back. Static under reduced motion. */
export function DotPortrait({ src, alt, initials, className }: DotPortraitProps) {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = box.current
    const cv = canvas.current
    const ctx = cv?.getContext('2d')
    if (!el || !cv || !ctx || !src) return

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const color = getComputedStyle(el).color
    let hx = new Float32Array(0)
    let hy = new Float32Array(0)
    let px = new Float32Array(0)
    let py = new Float32Array(0)
    let vx = new Float32Array(0)
    let vy = new Float32Array(0)
    // everything below is in real screen pixels; `scale` = how many per CSS px
    let W = 0
    let H = 0
    let scale = 1
    let dot = 1
    let mouse: { x: number; y: number } | null = null
    let raf = 0
    let img: HTMLImageElement | null = null
    let exact: { w: number; h: number } | null = null

    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      ctx.fillStyle = color
      for (let i = 0; i < px.length; i++) ctx.fillRect(px[i], py[i], dot, dot)
    }

    const build = () => {
      // no size while the page is hidden or not laid out yet: the ResizeObserver calls again once it has one
      scale = window.devicePixelRatio || 1
      const r = el.getBoundingClientRect()
      // exact only settles the rounding; a size far off (emulated or stale density) is ignored
      const pick = (css: number, px?: number) => (px !== undefined && Math.abs(px - css * scale) < 2 ? px : Math.round(css * scale))
      const w = pick(r.width, exact?.w)
      const h = pick(r.height, exact?.h)
      const grid = dotGrid(scale)
      const { step } = grid
      if (!img || w < step * 2 || h < step * 2) return
      // same size again: keep what is drawn
      if (px.length && w === W && h === H && grid.dot === dot) return
      dot = grid.dot
      W = cv.width = w
      H = cv.height = h
      // contain-fit, bottom aligned, on the dot grid
      const s = Math.min(W / img.naturalWidth, H / img.naturalHeight)
      const gw = Math.floor((img.naturalWidth * s) / step)
      const gh = Math.floor((img.naturalHeight * s) / step)
      const ox = Math.floor((W - gw * step) / 2)
      const oy = H - gh * step
      const off = document.createElement('canvas')
      off.width = gw
      off.height = gh
      const octx = off.getContext('2d', { willReadFrequently: true })
      if (!octx) return
      octx.drawImage(img, 0, 0, gw, gh)
      const data = octx.getImageData(0, 0, gw, gh).data
      const lum = new Float32Array(gw * gh)
      const alpha = new Float32Array(gw * gh)
      const raw = new Float32Array(gw * gh)
      for (let i = 0; i < gw * gh; i++) {
        raw[i] = (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]) / 255
        alpha[i] = data[i * 4 + 3] / 255
      }
      // sharpen (keeps glasses/eyes), then contrast + gamma so skin tones keep dots
      for (let y = 0; y < gh; y++) {
        for (let x = 0; x < gw; x++) {
          let sum = 0
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const yy = Math.min(gh - 1, Math.max(0, y + dy))
              const xx = Math.min(gw - 1, Math.max(0, x + dx))
              sum += raw[yy * gw + xx]
            }
          }
          const i = y * gw + x
          const l = raw[i] + (raw[i] - sum / 9) * SHARPEN
          lum[i] = Math.min(1, Math.max(0, (l - 0.5) * CONTRAST + 0.5)) ** GAMMA
        }
      }
      // round the bottom corners of the opaque area (PNG may have transparent padding)
      const b = opaqueBounds(alpha, gw, gh)
      const pts = b
        ? ditherPoints({ w: gw, h: gh, lum, alpha }).filter((p) => inRoundedBottom(p.x - b.x, p.y - b.y, b.w, b.h, b.w * PHOTO_CORNER))
        : []
      hx = Float32Array.from(pts, (p) => ox + p.x * step)
      hy = Float32Array.from(pts, (p) => oy + p.y * step)
      px = Float32Array.from(hx)
      py = Float32Array.from(hy)
      vx = new Float32Array(pts.length)
      vy = new Float32Array(pts.length)
      draw()
    }

    const tick = () => {
      let moving = false
      const radius = RADIUS * scale
      const push = PUSH * scale
      for (let i = 0; i < px.length; i++) {
        if (mouse) {
          const dx = px[i] - mouse.x
          const dy = py[i] - mouse.y
          const d2 = dx * dx + dy * dy
          if (d2 < radius * radius && d2 > 0.01) {
            const d = Math.sqrt(d2)
            const f = (1 - d / radius) * push
            vx[i] += (dx / d) * f
            vy[i] += (dy / d) * f
          }
        }
        vx[i] = (vx[i] + (hx[i] - px[i]) * SPRING) * DAMP
        vy[i] = (vy[i] + (hy[i] - py[i]) * SPRING) * DAMP
        px[i] += vx[i]
        py[i] += vy[i]
        if (Math.abs(vx[i]) > 0.02 || Math.abs(vy[i]) > 0.02 || Math.abs(hx[i] - px[i]) > 0.1) moving = true
      }
      if (!moving && !mouse) {
        // at rest: back on whole pixels
        px.set(hx)
        py.set(hy)
      }
      draw()
      raf = moving || mouse ? requestAnimationFrame(tick) : 0
    }

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect()
      mouse = { x: (e.clientX - r.left) * scale, y: (e.clientY - r.top) * scale }
      wake()
    }
    const onLeave = () => {
      mouse = null
    }

    const image = new Image()
    image.onload = () => {
      img = image
      build()
    }
    image.src = src

    // the canvas' exact size in screen pixels, also reported on zoom or a move to another monitor (Safari: rounded instead)
    const ro = new ResizeObserver(([entry]) => {
      const size = entry?.devicePixelContentBoxSize?.[0]
      exact = size ? { w: size.inlineSize, h: size.blockSize } : null
      build()
    })
    try {
      ro.observe(cv, { box: 'device-pixel-content-box' })
    } catch {
      ro.observe(cv)
    }
    if (!still) {
      cv.addEventListener('pointermove', onMove)
      cv.addEventListener('pointerdown', onMove)
      cv.addEventListener('pointerleave', onLeave)
      cv.addEventListener('pointerup', onLeave)
    }
    return () => {
      image.onload = null
      ro.disconnect()
      cancelAnimationFrame(raf)
      cv.removeEventListener('pointermove', onMove)
      cv.removeEventListener('pointerdown', onMove)
      cv.removeEventListener('pointerleave', onLeave)
      cv.removeEventListener('pointerup', onLeave)
    }
  }, [src])

  if (!src) return <Portrait src={null} alt={alt} initials={initials} className={className} />

  return (
    <div ref={box} role="img" aria-label={alt} data-dot-portrait className={cn('relative aspect-[4/5] text-ink', className)}>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full touch-pan-y" />
    </div>
  )
}
