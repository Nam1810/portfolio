import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Grid } from './Grid'

interface SectionProps {
  label?: string
  className?: string
  children: ReactNode
}

/** Vertical band separated by whitespace (never lines). */
export function Section({ label, className, children }: SectionProps) {
  return (
    <Grid as="section" className={cn('gap-y-6 pb-20 md:pb-28', className)}>
      {label ? <h2 className="text-sm font-medium text-muted md:col-span-12">{label}</h2> : null}
      {children}
    </Grid>
  )
}
