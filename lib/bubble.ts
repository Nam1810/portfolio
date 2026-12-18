/** px from the cursor to the bubble */
export const GAP = 16
/** px from the bubble's side to the middle of its tail, which points at the cursor */
export const TAIL = 21
/** px to keep free at the window's sides; at the top that includes the 52px nav */
const EDGE = 12
const NAV = 52

export interface Place {
  side: 'right' | 'left'
  edge: 'top' | 'bottom'
}

/** Where a w×h bubble goes for a cursor at (x, y) in a window vw wide: above and to the right, unless that is cut off. */
export function placeBubble({ x, y, w, h, vw }: { x: number; y: number; w: number; h: number; vw: number }): Place {
  const overRight = x - TAIL + w - (vw - EDGE)
  const overLeft = EDGE - (x + TAIL - w)
  return {
    side: overRight <= 0 || overRight <= overLeft ? 'right' : 'left',
    edge: y - GAP - h >= NAV + EDGE ? 'top' : 'bottom',
  }
}

/** how long a tapped bubble stays */
export const TAP_MS = 2500
