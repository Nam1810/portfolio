# Portfolio spec
status: APPROVED (OWNER) · updated: 2026-12-17

## Purpose
- owner: Nguyen Phuong Nam
- use: job hunting; readers = recruiters / hiring managers
- priority: present CV content visually
- nature: TEMPLATE. All text/lists change often → edit in one content file, never in components.

## Scope
- pages: `/` Home · `/works` · `/works/[slug]` · `/about`
- target this round: runs on localhost (`next dev`), viewed in Brave Origin. OWNER
- out: Vercel setup, git remote, domain, CMS, contact form, blog, dark mode, i18n, analytics
- must stay Vercel-ready: standard Next.js, all pages static

## Anti-goals (fail even if working)
- text-heavy pages / CV pasted as prose
- lines, borders, hairline separators. OWNER rejected; separate with whitespace + grey surfaces
- content hard-coded in components
- phone number anywhere

## Stack
- Next.js App Router + TypeScript. OWNER
- UI base: shadcn/ui (Radix) + Tailwind CSS. OWNER (chose A)
  - rejected: full styled libs (Mantine/HeroUI/Chakra; strong default look, heavy), unstyled primitives only (least time saved)
- version, folders → AGENT

## Design system — DECIDED (OWNER: wrap library in own DS)
- layer 1 tokens: colors, type scale, radius, spacing, 12-col grid → Tailwind theme / CSS vars; values per "Visual language"
- layer 2 wrappers (pages import ONLY these, never raw shadcn): `Button`, `Pill`, `Tile`, `Cover`, `Grid`, `Section`, `Nav` (names/additions → AGENT)
- shadcn components restyled via tokens; only add the ones used
- restyle site = edit tokens, not pages

## Content architecture — DECIDED (OWNER: approach A)
- single typed file `content/profile.ts`; all pages read from it
- rejected: B MDX-per-work (more setup; revisit if works become long), C headless CMS (external service; overkill)
- assets in `public/` (portrait, logos, covers)

## Visual language — DECIDED (OWNER: "Apple × Swiss grid", less text, whitespace)
- grid: 12 cols desktop, wide side margins; 1 col mobile
- font: Apple system stack (SF Pro), fallback Inter. AGENT
- headings: very large, bold, tight tracking (Home name ≈96px desktop)
- colors: text `#1d1d1f`; secondary `#86868b`/`#6e6e73`; surface `#f5f5f7`; bg white; per-company accent
- radius: tiles/covers 24–28px; pills fully round
- prose: ≤1–2 sentences per block
- motion: minimal hover only; respect `prefers-reduced-motion`. AGENT

## Pages — DECIDED (OWNER approved mockups)
mockups: `.superpowers/brainstorm/59518-1797483362/content/home-direction-v2.html` (V1), `works-about.html`

### Global
- nav: short name left (links home, current on `/`); Works / About right; no "Home" link (apple-design: specific labels) — DECIDED (OWNER); active = dark text; no border
- metadata (title, description, OG) derived from content file

### Home (`V1 · Quiet grid`)
1. hero — OWNER: min-h 88svh; `.hero-glow` background (ref: seyityilmaz.com, 4 pastel gradients, 9s drift), hero only, eased mask to nothing at hero bottom, still under reduced motion; DotPortrait left 4 cols (dithered dots, always on whole screen pixels at any density/zoom: `dotGrid`, retina step 3 dot 2, 1x step 2 dot 1; scatter on hover, bottom corners rounded, static under reduced motion); text right; eyebrow = [live dot + motion-safe ping halo if `available`] role · [heroicons solid MapPinIcon, `--color-pin`] `openTo`, dot and pin same visible width (~10px) and text gap; name 2 lines; one-liner
2. "Selected work" + far-right "View all" text button + arrow, no pill (→ /works); it and Replay hover = darker gray only, no background: WorkRows — OWNER: outcome rows; title+summary left, metric right (result.bigNumber ?? coverFallback.text); two text styles only: title = metric (ink semibold), summary (body muted-2); no number, no tag; hover devices: cover preview follows cursor (spring lag, speed tilt), clip-path reveal, crossfade between works, other rows dim; reduced motion: no lag/tilt
3. "Skills and tool stack" — OWNER: SkillDrop (matter-js); skills + softSkills as pills pour from a narrow centre spout into an invisible overflow-hidden box and pile up (hourglass sand); starts when 45% of the box passes mid-screen (= just before it is centred), or page bottom reached with box on screen; pills can be grabbed, swung into others, thrown (touch: sideways drag grabs, vertical swipe scrolls); reduced motion: static wrap. `homeSkills` now unused (OPEN)
- experience timeline NOT on home — OWNER. `components/home/Timeline.tsx` unused, kept for reuse (OPEN)
- large whitespace between bands

### Works index
- eyebrow + heading "Works"
- OWNER: 3 cards on a 2×2 board, one always 2 tiles big (start: 1st across the top); mouse hover / keyboard focus grows a card over a neighbour tile, horizontal or vertical at random, others refill (`lib/tiles.ts`); grown card stays big on leave; no background behind cards — moving cards hide their title, fade it in on landing; touch + reduced motion: still; mobile 1-up; every further 3 works = own board, leftovers 2-up
- card = cover + title + 1 tag pill; no description; whole card links
- cover fallback (no image): flat color (≤6% tone shift) + semibold short text (`−20%`, `GTM`, `RCA`)

### Work detail `/works/[slug]`
1. eyebrow `company · year`; big title; one-line summary
2. full-width cover (image or fallback)
3. facts row, 4 items: Role · Team · Tools · Result (grey label / bold value)
4. story, 3 steps: Problem → What I did → Result; each = label + one bold sentence (4 cols) + image (7 cols); Result may show big number on dark tile instead of image
5. "Next work →" link; wraps last → first

### Device sizes — DECIDED (OWNER)
- checked widths 320–2560 + phone landscape; no sideways scroll; tap areas ≥ 24px
- `max-w-page` 80rem; base font 112.5% ≥1920px, 125% ≥2400px → whole site scales; use rem, not px, for heights
- hero name: 40px <360, 48px, 56px ≥lg, 80px ≥xl (2 lines everywhere); Works titles cut only ≥lg
- phones: photo's empty left side pulled out (`--photo-left` from `measurePhoto`) so the person lines up with the text
- no hover on touch: every hover effect needs a touch version. Bubbles = tap + one self-shown hint on scroll (`CursorBubble` `hint`: photo, first greeting); footer bubble always visible; buttons/menu/rows react while pressed; Works board still

### About
1. "Hi, I'm Nam" (h1 tag, H3 size: subhead; no "About me" label) + bio in body text (= CV "Objective" paragraph, OWNER) + portrait (OWNER: 4 cols + 12% wider to the left; bottom corners rounded on the visible area like home; both sides = same white card (size, corners, `--shadow-card`), measured at build by `lib/measure-photo.ts` so it never resizes on load; `Tilt` = 3D lean toward cursor only over the visible photo, eases in across an 80px zone around it, max 12°, look from meshlabs-ai.vercel.app/about; `.photo-glare` = glare on cursor side + diagonal reflection sweep, masked to the photo outline, dimmer when level, gone when the cursor leaves; still on touch / reduced motion; click = coin-like spin on the spot (`lib/spin.ts`: damped springs: fast flick slowed by friction over 2.5 sideways spins, ~8° overshoot, settle; ~1.1x pop toward viewer; no lift) to white card with `portraitBack` image, click again = back; reduced motion: turns at once; mouse over photo: cursor becomes a 16px blue circle, 0.6s later `portraitBubble` pops out of it as the footer's `ChatBubble` (back side: `portraitBack.bubble`, swapped ~0.8s into the spin), phosphor `HandPointingIcon` fill + 1px black outline after the text, tilted -15°, above-right by default, slides left / below when the window or nav would cut it off (`lib/bubble.ts`))
2. OWNER: all skill pills in one full-width strip scrolling sideways forever (`Marquee`), no heading, ends fade, pauses on hover; light gray `x1` button under its right end cycles speed x1/x2/x5/x100/x100,000, sideways motion blur = distance covered in a 1/48s shutter, `smearAt` (none at x1 or while paused); reduced motion: wrapped list
3. experience, then education (OWNER): both `TimelineList`; experience = shortName, `role · location`, years (`2026 – Now`), oldest first, current job's dot green (`live`); optional `details[]` (body text, shortened from the CV) behind a plain chevron button (no circle, OWNER) at the row's right end, whole row clickable, several can be open; no details → no button (education has none yet: OPEN). Vertical timeline, content order, one row each: dot · dates · logo chip · title + subtitle (mobile: logo left, text stacked); thin `fill` line joins the dots, first to last (OWNER: only exception to the no-lines rule). OWNER
4. languages: flag (optional `flag` = ISO country code → country-flag-icons; never emoji: render as letters on Windows) · name · level text, small, under a greeting (subhead size) in that language (`SayHi`; no level bars). Hover greeting → others go light gray, cursor circle + bubble `hello.bubble` with waving hand (`CursorBubble` `tap`: finger / Enter shows it 2.5s). OWNER; bubble lines = AGENT drafts (DEFAULT)
5. buttons: Download CV · Email ↗ · LinkedIn ↗ (lucide `ArrowUpRight`; every outgoing button: hover turns it 45° to the right with slight overshoot, none on reduced motion; OWNER)

### Contact links — DECIDED (OWNER)
- email + LinkedIn always render as labeled pill buttons ("Email", "LinkedIn"); never show raw URL / handle / address as text

## Content model (`content/profile.ts`)
- `person`: name, shortName, role, location, oneLiner, bio, portrait, portraitBack? ({src, alt, bubble?}), portraitBubble?, email, linkedin, cvUrl (`string|null`)
- `experience[]`: company, shortName, role, start `YYYY-MM`, end `YYYY-MM|null`, location, accent, logo?, details[]?
- `skills[]`, `softSkills[]`
- `languages[]`: name, levelLabel, flag?, hello {text, lang, bubble}
- `education[]`: title, subtitle, dates
- `works[]`: slug, title, summary, tag, company, year, placeholder bool, cover?, coverFallback {text, color}, facts {role, team, tools, result}, steps {problem, did, result: {text, image?}}

## Initial data (from CV PDF; builder needs no PDF)
- name: Nguyen Phuong Nam · shortName: Nam · location: Da Nang, Viet Nam
- role: `Technical Support Engineer`. DEFAULT (Figma file said "Technical Operations Engineer")
- email: namnguyen181001@gmail.com
- linkedin: `https://www.linkedin.com/in/nam-nguyen-dn`. DEFAULT (OWNER: use for now)
- phone: NEVER shown

| company | short | role | start | end | location |
|---|---|---|---|---|---|
| AvePoint Danang | AvePoint | Technical Support Engineer | 2026-03 | null | Da Nang |
| Concentrix Malaysia | Concentrix | Technical Solutions Specialist | 2023-09 | 2025-08 | Kuala Lumpur |
| FPT Software | FPT Software | Internship | 2022-01 | 2022-04 | Da Nang |

- skills: Incident Management; Dynamics 365; System Monitoring; GTM, GA4, GSC & Meta CAPI; n8n & Workflow Automation; REST APIs & Webhooks; Defect Analysis; Jira/Ticket Tracking
- softSkills: Cross-functional Teamwork; Analytical Problem Solving; Adaptability & Ownership; Technical Documentation
- languages: Vietnamese Native · English C1/C2 · Japanese Intermediate
- education: FPT University, Bachelor's, 2019-09→2023-05 · ISTQB Foundation (Web Application Testing), 2023-05→2023-08 · Meta Certified Creative Strategy Professional, 2024-01
- objective (source for oneLiner/bio): troubleshooting, system integrations, documentation, SOPs, process optimization, system reliability, data-flow analysis
- CV achievements (source for works/stats): SOPs cut avg incident resolution −20% (Concentrix) · P1/P2 incidents for high-revenue accounts · JS in GTM for ad tracking · Dynamics 365 escalation + RCA (AvePoint) · coached new hires → QA scores up

## Placeholder works (placeholder: true; text = filler)
1. SOPs that made incidents faster to fix — Concentrix — cover `−20%`
2. Fixing ad tracking with JavaScript — Concentrix — cover `GTM`
3. Dynamics 365 root causes — AvePoint — cover `RCA`

## Assets
- portrait, company logos, work covers/images: not supplied → placeholder visuals (portrait: grey tile + initial; logos: letter mark; covers: flat color). AGENT
- CV file: none in repo

## Download CV button — DECIDED (OWNER)
- target (future): external Google Drive link to the PDF, opens in new tab
- now: `cvUrl = null` → button rendered disabled (dimmed, not clickable) until the link lands — DECIDED (OWNER, replaces "does nothing")
- set `cvUrl` in content file → button becomes link; no code change

## Placeholder works visibility — DECIDED (OWNER)
- shown everywhere (localhost + any future live site); no hide logic
- `placeholder: true` = marker only, so agents can find filler to replace

## AGENT calls (builder decides)
- Next.js version (current stable), Tailwind vs CSS Modules, folder layout, components
- exact type scale, spacing, breakpoints (follow mockups)
- `next/image`; placeholder visuals
- a11y: semantic headings, alt text from content, contrast, focus styles
- `metadataBase` from env var, fallback localhost
- README: short "edit content" section → content file + `public/`

## Visual polish (unslop pass) — DECIDED (OWNER approved)
- type: Apple (apple.com) scale + weights 400/600 only — tokens in app/globals.css; enforced by tests/type-system.test.tsx (OWNER)
- copy: headlines, one-liners, summaries, step texts end without a period; paragraphs keep them
- signature: green live dot (`--color-live` #34c759, Apple system green) = available for work, hero eyebrow only
- color: Apple system (apple.com): neutrals + blue #0071e3 (primary button, focus), link #0066cc (text links), black dark tiles; tokens only, enforced by tests/color-system.test.tsx (OWNER)
- step with no image → text only, no empty tile
- work tags: muted text, not pills; covers: no hover scale or fade
- feel (apple-design skill, emilkowalski/skills): press feedback on pointer-down (buttons scale 0.97, work cards 0.98, 100ms ease-out, motion-safe only); nav = sticky translucent material (`.nav-material`: paper 80% + blur 20px + saturate 180%; clear at page top, frosts over first 80px of scroll), solid under prefers-reduced-transparency / prefers-contrast: more; font-optical-sizing auto; enforced by tests/apple-feel.test.tsx (OWNER)
- n/a here (no gestures/sheets): springs, velocity handoff, momentum, rubber-banding

## Icons — OWNER
- never hand-draw icons: lucide-react (outline UI icons), @heroicons/react solid (filled icons, lucide has none), @phosphor-icons/react fill (only what heroicons lacks, e.g. pointing hand), country-flag-icons (flags)

## Footer — OWNER
- every page (layout): `bg-surface` band, h2 "Let’s work together", Email (primary) + LinkedIn (secondary) buttons, caption line `© <build year> <name>` left, `person.credit` far right (maker name underlined → their site in new tab; hover/focus pops a blue chat bubble `credit.bubble`); no lines
- slide-under (ref: efferd footer-6, effect only): footer sticky bottom behind opaque `main` (z-10), page lifts off it, casting a very faint shadow (`--shadow-lift`); CSS only; static under reduced motion or viewport height < 640px; keyboard focus raises it above `main`
