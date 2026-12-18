'use client'

import { useEffect, useRef } from 'react'
import { ditherPoints, inRoundedBottom } from '@/lib/dither'
import { cn } from '@/lib/utils'
import { Portrait } from './Portrait'

interface DotPortraitProps {
  src: string | null
  alt: string
  initials?: string
  className?: string
}

/** CSS px between dots */
const STEP = 1.8
/** dot size, CSS px */
const DOT = 1.1
/** cursor push radius, CSS px */
const RADIUS = 56
const PUSH = 3
const SHARPEN = 2.5
const CONTRAST = 1.6
const GAMMA = 1.3
/** bottom-corner radius, share of photo width */
const CORNER = 0.14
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
    let W = 0
    let H = 0
    let mouse: { x: number; y: number } | null = null
    let raf = 0
    let img: HTMLImageElement | null = null

    const draw = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, cv.width, cv.height)
      const dpr = cv.width / W
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = color
      for (let i = 0; i < px.length; i++) ctx.fillRect(px[i], py[i], DOT, DOT)
    }

    const build = () => {
      // no size while the page is hidden or not laid out yet: the ResizeObserver calls again once it has one
      if (!img || el.clientWidth < STEP * 2 || el.clientHeight < STEP * 2) return
      W = el.clientWidth
      H = el.clientHeight
      const dpr = window.devicePixelRatio || 1
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
      // contain-fit, bottom aligned, on the dot grid
      const s = Math.min(W / img.naturalWidth, H / img.naturalHeight)
      const gw = Math.floor((img.naturalWidth * s) / STEP)
      const gh = Math.floor((img.naturalHeight * s) / STEP)
      const ox = (W - gw * STEP) / 2
      const oy = H - gh * STEP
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
      let x0 = gw, x1 = 0, y0 = gh, y1 = 0
      for (let i = 0; i < gw * gh; i++) {
        if (alpha[i] < 0.5) continue
        const x = i % gw
        const y = (i - x) / gw
        if (x < x0) x0 = x
        if (x > x1) x1 = x
        if (y < y0) y0 = y
        if (y > y1) y1 = y
      }
      const bw = x1 - x0 + 1
      const bh = y1 - y0 + 1
      const pts = ditherPoints({ w: gw, h: gh, lum, alpha }).filter((p) =>
        inRoundedBottom(p.x - x0, p.y - y0, bw, bh, bw * CORNER),
      )
      hx = Float32Array.from(pts, (p) => ox + p.x * STEP)
      hy = Float32Array.from(pts, (p) => oy + p.y * STEP)
      px = Float32Array.from(hx)
      py = Float32Array.from(hy)
      vx = new Float32Array(pts.length)
      vy = new Float32Array(pts.length)
      draw()
    }

    const tick = () => {
      let moving = false
      for (let i = 0; i < px.length; i++) {
        if (mouse) {
          const dx = px[i] - mouse.x
          const dy = py[i] - mouse.y
          const d2 = dx * dx + dy * dy
          if (d2 < RADIUS * RADIUS && d2 > 0.01) {
            const d = Math.sqrt(d2)
            const f = (1 - d / RADIUS) * PUSH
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
      draw()
      raf = moving || mouse ? requestAnimationFrame(tick) : 0
    }

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect()
      mouse = { x: e.clientX - r.left, y: e.clientY - r.top }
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

    const ro = new ResizeObserver(() => build())
    ro.observe(el)
    if (!still) {
      cv.addEventListener('pointermove', onMove)
      cv.addEventListener('pointerdown', onMove)
      cv.addEventListener('pointerleave', onLeave)
      cv.addEventListener('pointerup', onLeave)
    }
    return () => {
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
