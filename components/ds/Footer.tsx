import { Button } from './Button'
import { Grid } from './Grid'

interface FooterProps {
  name: string
  email: string
  linkedin: string
  /** build year, e.g. '2026' */
  year: string
}

/** Closing band on every page: gray surface, contact buttons, copyright. No lines. */
export function Footer({ name, email, linkedin, year }: FooterProps) {
  return (
    <footer className="bg-surface">
      <Grid className="gap-y-8 pt-20 pb-10 md:pt-28">
        <h2 className="text-headline-sm font-semibold md:col-span-12 md:text-headline">Let’s work together</h2>
        <div className="flex flex-wrap gap-3 md:col-span-12">
          <Button href={`mailto:${email}`}>Email</Button>
          <Button href={linkedin} variant="secondary">
            LinkedIn
          </Button>
        </div>
        <p className="mt-12 text-caption text-muted md:col-span-12 md:mt-20">
          © {year} {name}
        </p>
      </Grid>
    </footer>
  )
}
