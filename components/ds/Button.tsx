import type { ReactNode } from 'react'
import { Button as UIButton } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface ButtonProps {
  /** null/undefined → disabled button (e.g. CV link not set yet) */
  href?: string | null
  variant?: 'primary' | 'secondary'
  className?: string
  children: ReactNode
}

const base =
  'h-auto rounded-full border-0 px-[22px] py-3 text-body font-normal focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2 motion-safe:transition-[color,background-color,transform] motion-safe:duration-100 motion-safe:ease-out motion-safe:active:scale-[0.97]'
const variants = {
  primary: 'bg-blue text-paper hover:bg-blue-hover',
  secondary: 'bg-fill text-ink hover:bg-fill-2',
}

export function Button({ href, variant = 'primary', className, children }: ButtonProps) {
  const classes = cn(base, variants[variant], className)

  if (!href) {
    return (
      <UIButton type="button" variant="default" disabled className={classes}>
        {children}
      </UIButton>
    )
  }

  const external = /^https?:\/\//.test(href)
  return (
    <UIButton asChild variant="default" className={classes}>
      <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}
        {external || href.startsWith('mailto:') ? <span aria-hidden="true"> ↗</span> : null}
      </a>
    </UIButton>
  )
}
