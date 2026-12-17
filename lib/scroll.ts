/** Share (0–1) of a section that has scrolled above the viewport's middle line. */
export function passedMid(top: number, height: number, viewportH: number): number {
  if (height <= 0) return 0
  return Math.min(1, Math.max(0, (viewportH / 2 - top) / height))
}

/** True when the page is scrolled to (within 2px of) its end: a last section can never pass mid-screen. */
export function atBottom(scrollY: number, viewportH: number, docH: number): boolean {
  return scrollY + viewportH >= docH - 2
}
