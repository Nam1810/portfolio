import { readdirSync } from 'node:fs'

/** Every folder holding our UI code. Derived, so a new components/<x> is covered automatically. components/ui = raw shadcn, exempt. */
export const ROOTS = [
  'app',
  ...readdirSync('components', { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== 'ui')
    .map((d) => `components/${d.name}`),
]
