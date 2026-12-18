/** 2×2 board: tiles 0 top-left, 1 top-right, 2 bottom-left, 3 bottom-right. layout[card] = the tiles it covers. */
export type Layout = number[][]

/** 3 cards: the first across the top, two below. */
export const START: Layout = [[0, 1], [2], [3]]

const BESIDE = { x: 1, y: 2 } as const

/**
 * Card i grows from its one tile to two, sideways ('x') or up/down ('y'). It keeps the tile it was on, so a
 * cursor on it stays on it. The old big card shrinks; the other small one moves by at most one tile.
 * A card that stays put keeps the same array, so callers can tell who moved.
 */
export function grow(layout: Layout, i: number, axis: 'x' | 'y'): Layout {
  if (layout[i].length !== 1) return layout
  const [from] = layout[i]
  const taken = [from, from ^ BESIDE[axis]].sort()
  const free = [0, 1, 2, 3].filter((t) => !taken.includes(t))
  const small = layout.findIndex((t, k) => k !== i && t.length === 1)
  const [at] = layout[small]
  // stay put if possible, else step to the free tile next to it (tiles differing by 3 are diagonal)
  const to = free.includes(at) ? at : free.find((t) => (t ^ at) !== 3)!
  const rest = free.filter((t) => t !== to)
  return layout.map((_, k) => (k === i ? taken : k === small ? (to === at ? layout[k] : [to]) : rest))
}

export function tileAt(x: number, y: number, w: number, h: number): number {
  return (x < w / 2 ? 0 : 1) + (y < h / 2 ? 0 : 2)
}

/** Coin flip for which way a card grows. Call from event handlers only, never while rendering. */
export const randomAxis = (): 'x' | 'y' => (Math.random() < 0.5 ? 'x' : 'y')
