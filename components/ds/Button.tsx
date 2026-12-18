import { ArrowRight, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Button as UIButton } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface ButtonProps {
  /** null/undefined → disabled button (e.g. CV link not set yet) */
  href?: string | null
  /** text: no pill, gray + arrow, darkens on hover (site pages only) */
  variant?: 'primary' | 'secondary' | 'text'
  /** fuller name for screen readers; must contain the visible text */
  label?: string
  className?: string
  children: ReactNode
}

const base =
  'h-auto rounded-full border-0 px-[22px] py-3 text-body font-normal focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2 motion-safe:transition-[color,background-color,transform] motion-safe:duration-100 motion-safe:ease-out motion-safe:active:scale-[0.97]'
const variants = {
  primary: 'bg-blue text-paper hover:bg-blue-hover active:bg-blue-hover',
  secondary: 'bg-fill text-ink hover:bg-fill-2 active:bg-fill-2',
  text: 'group/text gap-1 bg-transparent px-0 py-1 text-body-sm text-muted-2 hover:bg-transparent hover:text-ink active:text-ink',
}
export function Button({ href, variant = 'primary', label, className, children }: ButtonProps) {
  const classes = cn(base, variants[variant], className)

  if (!href) {
    return (
      <UIButton type="button" variant="default" disabled className={classes}>
        {children}
      </UIButton>
    )
  }

  // site pages (not files like /cv.pdf) navigate without a reload
  if (/^\/[^.]*$/.test(href)) {
    return (
      <UIButton asChild variant="default" className={classes}>
        <Link href={href} aria-label={label}>
          {children}
          {variant === 'text' ? (
            <ArrowRight aria-hidden="true" className="size-3 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover/text:translate-x-0.5" />
          ) : null}
        </Link>
      </UIButton>
    )
  }

  const external = /^https?:\/\//.test(href)
  const leaves = external || href.startsWith('mailto:')
  return (
    <UIButton asChild variant="default" className={cn(leaves && 'group/out gap-1.5', classes)}>
      <a href={href} aria-label={label} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}
        {leaves ? (
          // ↗ swings round to →, a little past it and back
          <ArrowUpRight
            aria-hidden="true"
            strokeWidth={1.75}
            className="size-4 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-safe:group-hover/out:rotate-45 motion-safe:group-active/out:rotate-45"
          />
        ) : null}
      </a>
    </UIButton>
  )
}
