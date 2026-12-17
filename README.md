# Portfolio — Nguyen Phuong Nam
reader: AI agents · format rules: `CLAUDE.md`

## Purpose
- job-hunting portfolio; template, content changes often
- pages: `/` · `/works` · `/works/[slug]` · `/about` (all static)

## Commands
- `pnpm dev` → http://localhost:3100 (open in Brave Origin)
- `pnpm test` → Vitest (includes content validation)
- `pnpm build` → static build
- `pnpm lint`

## Edit content
- all text/lists: `content/profile.ts` (header comment = rules)
- types: `content/types.ts`
- images: `public/images/` → reference `/images/<file>`
- after edits: `pnpm test` (validateProfile catches bad data)

## Code rules
- pages import UI only from `components/ds` (never `components/ui` = raw shadcn)
- restyle = edit tokens in `app/globals.css`
- type: Apple scale only (`text-hero|headline|subhead|eyebrow|intro|body|body-sm|caption`, `-sm` below md), weights 400/600; new size token → also add to `lib/utils.ts` cn config (enforced by `tests/type-system.test.tsx`)
- color: Apple tokens only (`ink muted-2 muted fill-2 fill surface paper black blue link live`); no hex/palette classes in components; content accents via inline style (enforced by `tests/color-system.test.tsx`)
- shadcn files import `cn` from `@/lib/utils`, never from `"cn"`
- no border/divider lines (enforced by `tests/no-lines.test.ts`)
- tests use frozen `tests/fixtures/profile.ts`; only `tests/content.test.ts` reads live content (enforced by `tests/no-live-content.test.ts`)

## Docs
- spec: `docs/superpowers/specs/2026-12-17-portfolio-design.md`
- plan: `docs/superpowers/plans/2026-12-17-portfolio.md`
