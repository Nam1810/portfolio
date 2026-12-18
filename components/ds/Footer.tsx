import type { Person } from '@/content/types'
import { Button } from './Button'
import { ChatBubble } from './ChatBubble'
import { Grid } from './Grid'

interface FooterProps {
  name: string
  email: string
  linkedin: string
  /** build year, e.g. '2026' */
  year: string
  /** who made the site (Vietnamese), far right of the copyright line */
  credit: Person['credit']
}

/**
 * Closing band on every page: gray surface, contact buttons, copyright. No lines.
 * Slide-under: sticks to the viewport bottom behind <main> (opaque, z-10), so the page lifts off it.
 * Static under reduced motion and on short screens, where a pinned footer's top would be unreachable.
 * Keyboard focus raises it above <main>, or the focused link would be covered.
 */
export function Footer({ name, email, linkedin, year, credit }: FooterProps) {
  return (
    <footer className="bottom-0 z-0 bg-surface has-[:focus-visible]:z-20 motion-safe:[@media(min-height:640px)]:sticky">
      <Grid className="gap-y-8 pt-20 pb-10 md:pt-28">
        <h2 className="text-headline-sm font-semibold md:col-span-12 md:text-headline">Let’s work together</h2>
        <div className="flex flex-wrap gap-3 md:col-span-12">
          <Button href={`mailto:${email}`}>Email</Button>
          <Button href={linkedin} variant="secondary">
            LinkedIn
          </Button>
        </div>
        <div className="mt-12 flex justify-between gap-6 text-caption text-muted md:col-span-12 md:mt-20">
          <p>
            © {year} {name}
          </p>
          <p lang="vi" className="text-right">
            {credit.text}{' '}
            <span className="relative inline-block">
              <a
                href={credit.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-describedby="credit-bubble"
                className="peer relative rounded-sm pointer-coarse:after:absolute pointer-coarse:after:-inset-3 underline underline-offset-2 hover:text-ink active:text-ink focus-visible:ring-2 focus-visible:ring-blue focus-visible:outline-none motion-safe:transition-colors"
              >
                {credit.name}
              </a>
              <ChatBubble
                id="credit-bubble"
                role="tooltip"
                className="right-0 bottom-full mb-3 [@media(hover:none)]:visible [@media(hover:none)]:scale-100 [@media(hover:none)]:opacity-100 peer-hover:visible peer-hover:scale-100 peer-hover:opacity-100 peer-focus-visible:visible peer-focus-visible:scale-100 peer-focus-visible:opacity-100"
              >
                {credit.bubble}
              </ChatBubble>
            </span>
          </p>
        </div>
      </Grid>
    </footer>
  )
}
