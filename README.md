# Portfolio — Nguyen Phuong Nam
reader: AI agents · format rules: `CLAUDE.md`

## AI agents: start here
- just cloned or pulled → run `pnpm install && pnpm run prepare`, then read `AGENTS.md` (mandatory rules) before any edit

## Purpose
- job-hunting portfolio; template, content changes often
- pages: `/` · `/works` · `/works/[slug]` · `/about` (all static)

## Commands
- `pnpm dev` → http://localhost:3100 (open in Brave Origin)
- `pnpm test` → Vitest (includes content validation)
- `pnpm build` → static build
- `pnpm lint`
- `pnpm check` → lint + types + tests + build (= pre-push hook)

## Edit content
- all text/lists: `content/profile.ts` (header comment = rules)
- types: `content/types.ts`
- images: `public/images/` → reference `/images/<file>`
- after edits: `pnpm test` (validateProfile catches bad data)

## Code rules + contributing
- `AGENTS.md`

## Docs
- spec: `docs/superpowers/specs/2026-12-17-portfolio-design.md`
- plan: `docs/superpowers/plans/2026-12-17-portfolio.md`
