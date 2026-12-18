# Rules for every contributor and their AI (MANDATORY)

## After every clone or pull (do this without being asked)
1. `pnpm install && pnpm run prepare` (turns on the pre-push hook; `pnpm dev` and `pnpm test` also do)
2. `git config core.hooksPath` must print `.githooks`
3. re-read this file: rules may have changed in the pull

## Workflow
- before every push: `git pull --rebase`, then `pnpm check` (lint, types, tests, build) must pass; pre-push hook runs it, never `--no-verify`
- push only when your human says so; never force-push or rewrite `main`
- check fails → fix the code. Never edit, skip or weaken a test, lint rule or hook to pass
- new behavior → add a test; design/behavior decision changed → update the spec
- stay in scope: no unrelated refactors, renames or restyling
- new dependency: only if nothing installed covers it; say why in the commit message

## Code
- pages import UI only from `components/ds`; never `components/ui` (raw shadcn) — `tests/repo-rules.test.ts`
- restyle = edit tokens in `app/globals.css`
- type: Apple scale only (`text-hero|headline|subhead|eyebrow|intro|body|body-sm|caption`, `-sm` below md), weights 400/600; new size token → also `lib/utils.ts` cn config — `tests/type-system.test.tsx`
- color: tokens only (`ink muted-2 muted fill-2 fill surface paper black blue link live pin`); no hex/palette classes; content accents via inline style — `tests/color-system.test.tsx`
- no border/divider lines; separate with whitespace (only exception: the line in `TimelineList`, About page) — `tests/no-lines.test.ts`
- icons: never hand-draw; `lucide-react`, `@heroicons/react` (filled), `@phosphor-icons/react` (filled, only if heroicons lacks it), `country-flag-icons`; brand SVGs only in `public/images/logos/` — `tests/repo-rules.test.ts`
- shadcn files import `cn` from `@/lib/utils`, never from `"cn"`
- animation: respect `prefers-reduced-motion`
- no `eslint-disable`, `@ts-ignore`, `test.skip` — `tests/repo-rules.test.ts`

## Content + privacy
- all text/lists live in `content/profile.ts`, never hardcoded in components
- tests use `tests/fixtures/profile.ts`; only `tests/content.test.ts` reads live content — `tests/no-live-content.test.ts`
- repo is PUBLIC: never commit phone numbers, PDFs/CVs, secrets — `tests/repo-rules.test.ts`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
