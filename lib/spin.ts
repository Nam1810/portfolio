/** one flip, ms: long enough for both springs to come to rest */
export const SPIN_MS = 1800
/** the other side first comes square about now; the rest is settling */
export const ARRIVE_MS = 800
/** full spins before the final half turn */
const SPINS = 2
/** samples; straight lines between them are invisible at this density */
const STEPS = 90

// Turn: flicked hard, then friction (decay per s) against a weak spring (rad/s) that pulls it square.
// SWING < DRAG keeps it slowing from the first instant; it passes square by ~8° and settles.
const DRAG = 3.6
const SWING = 1.9
// Zoom: the click knocks it toward the viewer, a stiffer spring pulls it back with one small rebound.
const POP = 0.21
const POP_DRAG = 4
const POP_SWING = 7

/**
 * Web Animations keyframes for spinning a card on the spot like a flicked coin, from `from` degrees
 * (0 front, 180 back) to the other side: damped springs sampled over time, not easing curves.
 */
export function spinFrames(from: number): Keyframe[] {
  const turn = SPINS * 360 + 180
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    // what is left at the end (about 1°) is taken off evenly, so it finishes exactly square
    const end = i / STEPS
    const t = (end * SPIN_MS) / 1000
    const left = (s: number) => Math.exp(-DRAG * s) * Math.cos(SWING * s)
    const angle = turn * (1 - left(t) + left(SPIN_MS / 1000) * end)
    const pop = i === STEPS ? 0 : POP * Math.exp(-POP_DRAG * t) * Math.sin(POP_SWING * t)
    return { offset: end, rotate: `y ${(from + angle).toFixed(2)}deg`, scale: (1 + pop).toFixed(4) }
  })
}
