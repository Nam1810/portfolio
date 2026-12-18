/** Nearest point inside a w×h box: a dragged pill follows the pointer but never through the walls. */
export function clampToBox(x: number, y: number, w: number, h: number): { x: number; y: number } {
  return { x: Math.min(w, Math.max(0, x)), y: Math.min(h, Math.max(0, y)) }
}

/** True when a pill's centre is nearer a side wall or the floor than half its height allows. The top is open. */
export function escaped(x: number, y: number, w: number, h: number, half: number): boolean {
  return x < half || x > w - half || y > h - half
}
