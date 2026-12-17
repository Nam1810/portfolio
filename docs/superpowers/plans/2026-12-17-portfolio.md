# Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Static 3-page portfolio (Home, Works + per-work pages, About) rendered entirely from one typed content file, running on localhost.

**Architecture:** Next.js App Router, all routes prerendered. `content/profile.ts` = single source of data; `lib/` = pure logic (timeline math, work lookup, validation); `components/ds/` = design-system wrappers over shadcn/ui + Tailwind tokens; page-level view components in `components/{home,works,about}/`; `app/**/page.tsx` stay thin.

**Tech Stack:** Next.js 16.x (latest stable at scaffold time), React 19, TypeScript, Tailwind CSS v4, shadcn/ui (Radix), Vitest + @testing-library/react + jsdom, pnpm, Node 26.

**Spec:** `docs/superpowers/specs/2026-12-17-portfolio-design.md` (read it; values below are copied from it)

## Global Constraints
- Docs/notes written by agents: AI-reader format per `CLAUDE.md` (bullets, key:value, no prose).
- All user-visible text and lists come from `content/profile.ts`. No literal content strings in components except fixed UI labels: "Works", "Selected works", "About me", "What I work with", "Languages", "Education", "Download CV", "Email", "LinkedIn", "Next work", "Role", "Team", "Tools", "Result", "Problem", "What I did", "Home", "About".
- Pages import only `components/ds/*` (never `components/ui/*` directly).
- No lines: no `border-*` width classes (except `border-0`), no `divide-*`, no `<hr>` in `app/`, `components/ds/`, `components/{home,works,about}/`.
- Colors: text `#1d1d1f`; secondary `#86868b` / `#6e6e73`; surface `#f5f5f7`; bg `#ffffff`.
- Radius: tiles/covers 24–28px; pills fully round.
- Font stack: `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", var(--font-inter), "Helvetica Neue", Arial, sans-serif`.
- Grid: 12 cols ≥ `md`; 1 col below `md`.
- Phone number never appears anywhere (not in content, not in output).
- Contact links render as labeled pill buttons; raw URL/email/handle never shown as text.
- Motion: hover only; wrap in `motion-safe:`.
- Focus: every interactive DS element has a visible `focus-visible:` ring (ink color).
- All routes static. `/works/[slug]` uses `generateStaticParams` + `dynamicParams = false`.
- Open URLs for the owner in Brave Origin: `open -a "Brave Origin" <url>`.

## Review Focus
1. Current job (`end: null`) → bar runs to build-time "now"; label `YYYY – Now`. Test in Task 3.
2. Last timeline label near right edge must not overflow → `labelAlign: 'end'` when `leftPct > 70`. Test in Task 3.
3. Template edits that break data (duplicate slug, `homeSkills` not in `skills`, end before start, language level outside 0–1, phone-like string) → `validateProfile` returns errors; suite fails. Tests in Task 2.
4. Missing assets (no portrait, logo, cover, step image) → visual fallback, never a broken `<img>`. Tests in Task 4.
5. Works count edge cases: 1 work → no "Next work" link; unknown slug → 404. Tests in Task 3 + Task 6.

---

## File map
| path | responsibility |
|---|---|
| `content/types.ts` | content interfaces |
| `content/profile.ts` | all data (`export const profile: Profile`) |
| `lib/validate.ts` | `validateProfile` |
| `lib/timeline.ts` | `computeTimeline` |
| `lib/works.ts` | `getWork`, `getNextWork`, `getAllSlugs` |
| `lib/site.ts` | `siteUrl` |
| `app/globals.css` | Tailwind v4 `@theme` tokens + shadcn vars |
| `components/ui/*` | shadcn generated (button, badge, progress) |
| `components/ds/{Button,Pill,Tile,Cover,Portrait,Grid,Section,Nav,Meter}.tsx` + `index.ts` | design system (Meter added in Task 7) |
| `components/home/{Hero,Timeline}.tsx` | Home views |
| `components/works/{WorksGrid,WorkDetail}.tsx` | Works views |
| `components/about/AboutView.tsx` | About view |
| `app/{layout,page}.tsx`, `app/works/page.tsx`, `app/works/[slug]/page.tsx`, `app/about/page.tsx` | thin routes + metadata |
| `tests/**` | Vitest tests |
| `README.md` | AI-format "edit content" section |

---

### Task 1: Scaffold, tooling, shadcn

**Files:** Create: project skeleton, `vitest.config.mts`, `tests/setup.ts`, `tests/smoke.test.ts`, `components/ui/{button,badge,progress}.tsx`, `.gitignore` entry. Modify: `CLAUDE.md`.

**Interfaces:** Produces: `@/*` path alias → repo root; `pnpm test`, `pnpm build`, `pnpm dev` scripts.

- [ ] **Step 1: Scaffold into scratch dir** (repo root already has `CLAUDE.md`, `docs/`, `.superpowers/`; avoid conflicts)
  Run: `pnpm create next-app@latest <scratch>/portfolio --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-pnpm --yes`
  Then copy everything except `.git` into repo root (`rsync -a --exclude .git <scratch>/portfolio/ ./`). If scaffold produced `CLAUDE.md`/`AGENTS.md`: keep repo `CLAUDE.md` content, add line `@AGENTS.md` if `AGENTS.md` exists.
- [ ] **Step 2: `git init`; add `.superpowers/` to `.gitignore`.**
- [ ] **Step 3: Read `node_modules/next/dist/docs/` pages for App Router `generateStaticParams`, `generateMetadata`, `next/font`, and Vitest testing guide before writing Next code.**
- [ ] **Step 4: Install test deps**: `pnpm add -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom vite-tsconfig-paths`. Add script `"test": "vitest run"`. `vitest.config.mts`: plugins react + tsconfigPaths, `environment: 'jsdom'`, `setupFiles: ['./tests/setup.ts']` (imports `@testing-library/jest-dom/vitest`).
- [ ] **Step 5: Smoke test** `tests/smoke.test.ts`: `expect(1 + 1).toBe(2)`. Run `pnpm test` → PASS.
- [ ] **Step 6: shadcn**: `pnpm dlx shadcn@latest init --yes --base-color neutral` then `pnpm dlx shadcn@latest add button badge progress --yes`.
- [ ] **Step 7: Verify** `pnpm build` → success. 
- [ ] **Step 8: Commit** `chore: scaffold next app, vitest, shadcn`

---

### Task 2: Content types, data, validation

**Files:** Create `content/types.ts`, `content/profile.ts`, `lib/validate.ts`, `tests/content.test.ts`, `README.md` (replace scaffold README).

**Interfaces — Produces:**
```ts
// content/types.ts
export interface Person { name: string; shortName: string; role: string; location: string; oneLiner: string; bio: string; portrait: string | null; email: string; linkedin: string; cvUrl: string | null }
export interface Experience { company: string; shortName: string; role: string; start: string /* YYYY-MM */; end: string | null; location: string; accent: string /* hex */; logo?: string }
export interface Language { name: string; flag: string; levelLabel: string; level: number /* 0–1 */ }
export interface Education { title: string; subtitle: string; dates: string }
export interface WorkStep { text: string; image?: string }
export interface Work { slug: string; title: string; summary: string; tag: string; company: string; year: number; placeholder: boolean; cover?: string; coverFallback: { text: string; color: string }; facts: { role: string; team: string; tools: string; result: string }; steps: { problem: WorkStep; did: WorkStep; result: WorkStep & { bigNumber?: string } } }
export interface Profile { person: Person; experience: Experience[]; skills: string[]; homeSkills: string[]; softSkills: string[]; languages: Language[]; education: Education[]; works: Work[] }
// lib/validate.ts
export function validateProfile(p: Profile): string[] // [] = valid
```

- [ ] **Step 1: Write failing tests** `tests/content.test.ts`:
  - `profile is valid`: `expect(validateProfile(profile)).toEqual([])`
  - `detects duplicate slug`: clone profile, push copy of `works[0]` → errors contain `/duplicate slug/i`
  - `detects homeSkill not in skills`: `homeSkills.push('Nope')` → `/homeSkills/`
  - `detects end before start`: experience `{start:'2024-05', end:'2024-01'}` → `/end before start/i`
  - `detects bad YYYY-MM`: `start:'2024-5'` → `/YYYY-MM/`
  - `detects level out of range`: `level: 1.2` → `/level/`
  - `detects phone-like string anywhere`: set `person.bio` to a 10-digit string → `/phone/i` (regex on `JSON.stringify(p)`: `/\+?\d[\d\s().-]{7,}\d/`, applied to string values excluding `start`/`end`/`dates`/hex colors)
  - `profile data matches CV`: `experience.map(e => [e.shortName, e.start, e.end])` equals `[['FPT Software','2022-01','2022-04'],['Concentrix','2023-09','2025-08'],['AvePoint','2026-03',null]]` (stored order = chronological ascending); `person.cvUrl === null`; `person.linkedin === 'https://www.linkedin.com/in/nam-nguyen-dn'`; `works.length === 3 && works.every(w => w.placeholder)`
- [ ] **Step 2: Run** `pnpm test tests/content.test.ts` → FAIL (modules missing).
- [ ] **Step 3: Write `content/types.ts` (above) and `content/profile.ts`** with spec "Initial data" + "Placeholder works" verbatim. Agent picks: oneLiner ("I keep SaaS platforms running."), 2-line bio, `homeSkills` (6 of `skills`), accents (AvePoint `#e5322d`, Concentrix `#0b3b4a`, FPT `#f26f21`), flags 🇻🇳 🇬🇧 🇯🇵, filler work text (one sentence per step; result bigNumber for work 1 = `−20%`), `portrait: null`, no logos/covers. Top-of-file comment block (AI format): how to edit, `placeholder` meaning, `cvUrl` null = inert button.
- [ ] **Step 4: Implement `validateProfile`** in `lib/validate.ts` covering exactly the cases tested.
- [ ] **Step 5: Run** `pnpm test` → PASS.
- [ ] **Step 6: README.md** (AI format): purpose, commands (`pnpm dev|build|test`), edit-content pointers (`content/profile.ts`, `public/images/`), DS rule (pages import `components/ds` only), link to spec + plan.
- [ ] **Step 7: Commit** `feat: content model, profile data, validation`

---

### Task 3: Pure logic (timeline, works, site url)

**Files:** Create `lib/timeline.ts`, `lib/works.ts`, `lib/site.ts`, `tests/timeline.test.ts`, `tests/works.test.ts`.

**Interfaces — Produces:**
```ts
// lib/timeline.ts
export interface TimelineItem { shortName: string; accent: string; logo?: string; leftPct: number; widthPct: number; yearsLabel: string; labelAlign: 'start' | 'end' }
export function computeTimeline(exp: Experience[], now: Date): { startYear: number; items: TimelineItem[] } // items sorted by start asc
// lib/works.ts
export function getAllSlugs(works: Work[]): string[]
export function getWork(works: Work[], slug: string): Work | undefined
export function getNextWork(works: Work[], slug: string): Work | null // wraps last→first; null if works.length < 2 or slug unknown
// lib/site.ts
export const siteUrl: URL // env NEXT_PUBLIC_SITE_URL ?? `https://${VERCEL_PROJECT_PRODUCTION_URL}` if set ?? 'http://localhost:3000'
```

Timeline algorithm (month index `m = year*12 + month-1`): `min` = earliest start; `nowM` from `now`; `total = nowM - min + 1`; per item `e = end ?? nowM`; `leftPct = (s-min)/total*100`; `widthPct = (e+1-s)/total*100`; `labelAlign = leftPct > 70 ? 'end' : 'start'`; `yearsLabel`: same year → `"2022"`; end null → `"2026 – Now"`; else `"2023 – 25"` (en dash, spaces, 2-digit end year).

- [ ] **Step 1: Failing tests** `tests/timeline.test.ts` using `profile.experience`, `now = new Date(2026, 11, 1)`:
  - `startYear === 2022`
  - items `shortName` order `['FPT Software','Concentrix','AvePoint']`
  - FPT `leftPct` 0, `widthPct` ≈ 6.667 (`toBeCloseTo(6.667, 2)`)
  - Concentrix `leftPct` ≈ 33.333, `widthPct` 40
  - AvePoint `leftPct` ≈ 83.333, `widthPct` ≈ 16.667, `labelAlign 'end'`, `yearsLabel '2026 – Now'`
  - labels FPT `'2022'`, Concentrix `'2023 – 25'`
  - unsorted input → same output order (sorted by start)
- [ ] **Step 2: Failing tests** `tests/works.test.ts` with `profile.works`:
  - `getAllSlugs` length 3, unique
  - `getWork(works, 'nope')` undefined
  - `getNextWork` of last → first; of first → second
  - `getNextWork([works[0]], works[0].slug)` → null
- [ ] **Step 3: Run** `pnpm test` → new tests FAIL.
- [ ] **Step 4: Implement** `lib/timeline.ts`, `lib/works.ts`, `lib/site.ts`.
- [ ] **Step 5: Run** `pnpm test` → PASS.
- [ ] **Step 6: Commit** `feat: timeline math and work lookup`

---

### Task 4: Design system (tokens + wrappers)

**Files:** Modify `app/globals.css`. Create `components/ds/{Button,Pill,Tile,Cover,Portrait,Grid,Section,Nav}.tsx`, `components/ds/index.ts`, `tests/ds.test.tsx`, `tests/no-lines.test.ts`.

**Interfaces — Produces** (all exported from `@/components/ds`):
```ts
Button(props: { href?: string | null; variant?: 'primary' | 'secondary'; children: ReactNode }) // href null/undefined → <button type="button"> no handler; http(s) → <a target="_blank" rel="noopener noreferrer"> + "↗"; mailto/internal → <a>; wraps shadcn Button (asChild for links)
Pill(props: { children: ReactNode }) // wraps shadcn Badge; bg surface, fully round, no border
Tile(props: { tone?: 'light' | 'dark'; className?: string; children: ReactNode }) // rounded-[28px]; light = surface, dark = #1d1d1f text #f5f5f7
Cover(props: { image?: string; alt: string; fallback: { text: string; color: string }; className?: string }) // image → next/image fill object-cover; else color block + big bold fallback.text, aria-label=alt
Portrait(props: { src: string | null; alt: string; className?: string }) // null → grey gradient div role="img" aria-label=alt
Grid(props: { as?: ElementType; className?: string; children: ReactNode }) // md:grid-cols-12 gap-x-6, side padding px-6 md:px-14, max-w ~1280 centered
Section(props: { label?: string; className?: string; children: ReactNode }) // vertical rhythm (large gap), optional small grey label
Nav(props: { shortName: string }) // 'use client'; links Home '/', Works '/works', About '/about'; active: '/' exact, others prefix; aria-current="page" + dark text; inactive grey
```
Tokens in `globals.css` `@theme`: colors (`--color-ink #1d1d1f`, `--color-muted #86868b`, `--color-muted-2 #6e6e73`, `--color-surface #f5f5f7`), font stack (Global Constraints), radius tokens (`--radius-tile 28px`), display sizes (e.g. `--text-display 6rem` / tracking `-0.05em`). Map shadcn vars (`--primary` → ink, `--secondary` → surface, `--radius`) onto these.

- [ ] **Step 1: Failing tests** `tests/ds.test.tsx` (mock `next/navigation` `usePathname`):
  - `Button` no href → `getByRole('button')`, `queryByRole('link')` null, `click` does not throw
  - `Button` href `https://x.test` → link with `target="_blank"`, `rel` contains `noopener`
  - `Button` href `mailto:a@b.c` → link without `target`
  - `Pill`/`Button` rendered `className` has no `/\bborder(?!-0\b)/`
  - `Cover` without image → no `img`, text `fallback.text` visible, `getByLabelText(alt)`
  - `Cover` with image → `img` present
  - `Portrait` src null → `getByRole('img', {name: alt})`, no `<img>` element
  - `Nav` pathname `/works/abc` → Works link `aria-current="page"`, Home not; pathname `/` → Home active
- [ ] **Step 2: Failing test** `tests/no-lines.test.ts`: read all `.tsx/.ts/.css` under `app/`, `components/ds/`, `components/home/`, `components/works/`, `components/about/` (skip missing dirs) → none match `/\bborder-(?!0\b)[a-z0-9]|\bborder\b(?![-\w])|\bdivide-|<hr\b/` outside comments. (Allows `border-0`; shadcn base-layer `@apply border-border` in globals.css is a color reset — whitelist that exact line.)
- [ ] **Step 3: Run** `pnpm test` → FAIL.
- [ ] **Step 4: Implement tokens + wrappers.**
- [ ] **Step 5: Run** `pnpm test` → PASS.
- [ ] **Step 6: Commit** `feat: design system tokens and wrappers`

---

### Task 5: Layout + Home

**Files:** Modify `app/layout.tsx`, `app/page.tsx`. Create `components/home/{Hero,Timeline}.tsx`, `tests/home.test.tsx`.

**Interfaces:** Consumes `profile`, `computeTimeline`, `siteUrl`, ds. Produces:
```ts
Hero(props: { person: Person }) // eyebrow `${role} · ${city}` (city = location before first comma); name split into 2 lines (last two words on line 2); oneLiner; Portrait right cols 10–12, aspect 4/5
Timeline(props: { experience: Experience[]; now: Date }) // label `${startYear} → Now`; md+: absolute bars at leftPct/widthPct, label under each (right-aligned when labelAlign 'end'); <md: vertical list (bar full width + label)
```
Layout: `next/font/google` Inter → `--font-inter`; `<Nav shortName>`; `metadata` = `{ metadataBase: siteUrl, title: { default: `${name} — ${role}`, template: `%s · ${name}` }, description: oneLiner, openGraph: { title, description } }`. Home page = Hero, Timeline (`now = new Date()` at build), Section with `homeSkills` Pills. Big whitespace between bands (≥ `py-24` desktop).

- [ ] **Step 1: Failing tests** `tests/home.test.tsx`:
  - `Hero` shows `profile.person.oneLiner`, eyebrow text `Technical Support Engineer · Da Nang`, `h1` contains `Nguyen` and `Phuong Nam`
  - `Timeline` (now 2026-12-01) → text `2022 → Now`; 3 items; `'2023 – 25'` visible; FPT bar `style.left === '0%'`
  - Changing `person.role` in a cloned profile changes the eyebrow (no hard-coded role)
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** `pnpm test` → PASS.
- [ ] **Step 5: Visual check**: `pnpm dev`, `open -a "Brave Origin" http://localhost:3000`; compare to mockup `home-direction-v2.html` V1 (desktop + ~390px width). No lines visible.
- [ ] **Step 6: Commit** `feat: layout and home page`

---

### Task 6: Works index + work detail

**Files:** Create `components/works/{WorksGrid,WorkDetail}.tsx`, `app/works/page.tsx`, `app/works/[slug]/page.tsx`, `tests/works-views.test.tsx`.

**Interfaces:** Consumes `getAllSlugs`, `getWork`, `getNextWork`, ds. Produces:
```ts
WorksGrid(props: { works: Work[] }) // works[0] full width (md:col-span-12, tall cover); rest md:col-span-6; each card = <Link href={`/works/${slug}`}> Cover + title + Pill(tag); no summary
WorkDetail(props: { work: Work; next: Work | null }) // eyebrow `${company} · ${year}`; h1 title; summary; Cover full width; facts 4× (Role/Team/Tools/Result) md:col-span-3; 3 steps (Problem / What I did / Result): text md:col-span-4, media md:col-start-6 md:col-span-7 (image → next/image, else surface Tile; result with bigNumber → dark Tile showing bigNumber); next → "Next work" + Link `${next.title} →`; next null → omit
```
Routes: `/works` page title "Works". `[slug]`: `generateStaticParams` from `getAllSlugs`; `export const dynamicParams = false`; `params` is a Promise (await it); unknown → `notFound()`; `generateMetadata` → `{ title: work.title, description: work.summary }`.

- [ ] **Step 1: Failing tests** `tests/works-views.test.tsx`:
  - `WorksGrid` → 3 links with hrefs `/works/<slug>`; first card wrapper has class `md:col-span-12`; `works[0].summary` NOT in document
  - `WorkDetail(work 0, next work 1)` → texts Role/Team/Tools/Result + their values; Problem/What I did/Result; `−20%`; link to `/works/${works[1].slug}`
  - `WorkDetail(next null)` → no "Next work" text
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** `pnpm test` → PASS.
- [ ] **Step 5: Visual check** `/works`, `/works/<each slug>`, `/works/nope` (→ 404) in Brave Origin vs `works-about.html` cards 1–2.
- [ ] **Step 6: Commit** `feat: works index and work pages`

---

### Task 7: About

**Files:** Create `components/about/AboutView.tsx`, `app/about/page.tsx`, `tests/about.test.tsx`.

**Interfaces:** Produces `AboutView(props: { profile: Profile })`: eyebrow "About me"; h1 `Hi, I’m ${shortName}.`; bio; Portrait (cols 9–12); Section "What I work with" → all `skills` then `softSkills` as Pills; Section "Languages" → per language flag, name, shadcn `Progress` (via a ds-level wrapper or inline in AboutView importing `@/components/ui/progress` is NOT allowed → add `Meter(props: { value: number; label: string })` to `components/ds`), levelLabel; Section "Education" → Tile per item (title, subtitle · dates); buttons: `Button href={cvUrl}` "Download CV", `Button href={`mailto:${email}`} variant secondary` "Email", `Button href={linkedin} variant secondary` "LinkedIn". Route metadata title "About".

- [ ] **Step 1: Failing tests** `tests/about.test.tsx`:
  - every `skills` + `softSkills` entry visible
  - `getAllByRole('progressbar')` length 3; Meter has accessible name = language name
  - 3 education titles visible
  - "Download CV" is `role=button`, not a link (cvUrl null)
  - "Email" link `href` = `mailto:namnguyen181001@gmail.com`; text content is "Email" only (raw address NOT in document)
  - "LinkedIn" link `href` = linkedin URL, `target="_blank"`; text `linkedin.com` NOT in document
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** (incl. `Meter` in ds + export). **Step 4: Run** `pnpm test` → PASS.
- [ ] **Step 5: Visual check** `/about` in Brave Origin vs `works-about.html` card 3.
- [ ] **Step 6: Commit** `feat: about page`

---

### Task 8: Final verification

- [ ] **Step 1:** `pnpm test` → all PASS. `pnpm lint` → no errors.
- [ ] **Step 2:** `pnpm build` → success; route table shows `/`, `/about`, `/works` as Static (○) and `/works/[slug]` as SSG (●) with 3 paths.
- [ ] **Step 3:** no phone-like string in `.next/server/app` (validateProfile regex).
- [ ] **Step 4:** `pnpm dev`; open all routes in Brave Origin at desktop and ~390px; confirm: no lines, whitespace bands, nav active state, Download CV inert, Email/LinkedIn buttons.
- [ ] **Step 5:** Update `CLAUDE.md` Pointers: add plan path + `content/profile.ts` as the edit point. Commit `chore: final verification`.
- [ ] **Step 6:** Leave dev server running; report URL `http://localhost:3000` to owner.
