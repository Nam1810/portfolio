/** one flip, ms */
export const SPIN_MS = 1300
/** full spins before the final half turn */
const SPINS = 2

/**
 * Web Animations keyframes for flipping a card like a coin spun on the spot, starting at `from` degrees
 * (0 front, 180 back). Spins sideways (around the upright axis), overshoots a touch and settles.
 */
export function spinFrames(from: number): Keyframe[] {
  const to = from + SPINS * 360 + 180
  return [
    { offset: 0, rotate: `y ${from}deg`, easing: 'cubic-bezier(0.2, 0.2, 0.7, 0.9)' },
    { offset: 0.82, rotate: `y ${to + 9}deg`, easing: 'ease-in-out' },
    { offset: 0.92, rotate: `y ${to - 4}deg`, easing: 'ease-in-out' },
    { offset: 1, rotate: `y ${to}deg` },
  ]
}
