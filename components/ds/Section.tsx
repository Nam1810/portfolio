import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Grid } from './Grid'

interface SectionProps {
  label?: string
  /** far right of the label line, e.g. a 'View all' button */
  action?: ReactNode
  className?: string
  children: ReactNode
}

/** Vertical band separated by whitespace (never lines). */
export function Section({ label, action, className, children }: SectionProps) {
  return (
    <Grid as="section" className={cn('gap-y-6 pb-20 md:pb-28', className)}>
      {label ? (
        <div className="flex items-center justify-between gap-3 md:col-span-12">
          <h2 className="text-eyebrow font-semibold">{label}</h2>
          {action}
        </div>
      ) : null}
      {children}
    </Grid>
  )
}
