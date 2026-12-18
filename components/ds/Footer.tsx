import { Button } from './Button'
import { Grid } from './Grid'

interface FooterProps {
  name: string
  email: string
  linkedin: string
  /** build year, e.g. '2026' */
  year: string
  /** who made the site (Vietnamese), far right of the copyright line */
  credit: string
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
          <p lang="vi">{credit}</p>
        </div>
      </Grid>
    </footer>
  )
}
