import { Progress } from '@/components/ui/progress'

/** Level bar (0–1). Accessible name = label. */
export function Meter({ value, label }: { value: number; label: string }) {
  return (
    <Progress
      value={Math.round(value * 100)}
      aria-label={label}
      className="h-1.5 bg-surface [&>[data-slot=progress-indicator]]:rounded-full [&>[data-slot=progress-indicator]]:bg-ink"
    />
  )
}
