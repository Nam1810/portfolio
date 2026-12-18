/** one coin toss, ms */
export const TOSS_MS = 1300
/** full spins before the final half turn */
const SPINS = 2
/** px up at the top of the arc, and toward the viewer */
const HEIGHT = 170
const NEARER = 140
/** share of the time in the air; the rest is the landing */
const LAND = 0.82

/**
 * Web Animations keyframes for tossing a card like a coin, starting at `from` degrees (0 front, 180 back).
 * Gravity: slows going up, speeds up coming down, one small bounce. Spins sideways (around the upright axis) at a steady pace, overshoots a touch and settles.
 */
export function tossFrames(from: number): { rise: Keyframe[]; spin: Keyframe[] } {
  const to = from + SPINS * 360 + 180
  const up = 'cubic-bezier(0.33, 0.67, 0.67, 1)'
  const down = 'cubic-bezier(0.33, 0, 0.67, 0.33)'
  return {
    rise: [
      { offset: 0, translate: '0px 0px 0px', easing: up },
      { offset: LAND / 2, translate: `0px -${HEIGHT}px ${NEARER}px`, easing: down },
      { offset: LAND, translate: '0px 0px 0px', easing: up },
      { offset: (1 + LAND) / 2, translate: '0px -10px 0px', easing: down },
      { offset: 1, translate: '0px 0px 0px' },
    ],
    spin: [
      { offset: 0, rotate: `y ${from}deg`, easing: 'cubic-bezier(0.2, 0.2, 0.7, 0.9)' },
      { offset: LAND, rotate: `y ${to + 9}deg`, easing: 'ease-in-out' },
      { offset: 0.92, rotate: `y ${to - 4}deg`, easing: 'ease-in-out' },
      { offset: 1, rotate: `y ${to}deg` },
    ],
  }
}
