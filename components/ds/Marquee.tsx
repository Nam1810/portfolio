import { cn } from '@/lib/utils'
import { Pill } from './Pill'

/** enough copies to fill very wide windows; keep in step with @keyframes marquee */
const COPIES = 4
/** seconds per item: the same speed however long the list is */
const PACE = 4

/**
 * Full-width strip of pills that scrolls sideways forever, fading at both ends. Pauses under the cursor.
 * Reduced motion: plain wrapped list.
 */
export function Marquee({ items, label, className }: { items: string[]; label: string; className?: string }) {
  return (
    <div
      className={cn(
        'group/marquee overflow-hidden motion-safe:mask-x-from-90% motion-reduce:mx-auto motion-reduce:max-w-[1280px] motion-reduce:px-6 md:motion-reduce:px-14',
        className,
      )}
    >
      <div
        data-marquee-track
        className="flex w-max group-hover/marquee:paused motion-safe:animate-[marquee_linear_infinite] motion-reduce:w-auto"
        style={{ animationDuration: `${items.length * PACE}s` }}
      >
        {Array.from({ length: COPIES }, (_, c) => (
          <ul
            key={c}
            aria-label={c === 0 ? label : undefined}
            aria-hidden={c > 0 || undefined}
            // trailing padding = the gap, so every copy is equally wide
            className={cn('flex shrink-0 gap-2.5 pr-2.5 motion-reduce:shrink motion-reduce:flex-wrap', c > 0 && 'motion-reduce:hidden')}
          >
            {items.map((s) => (
              <li key={s} className="shrink-0">
                <Pill>{s}</Pill>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}
