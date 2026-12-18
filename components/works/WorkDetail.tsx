import Image from 'next/image'
import Link from 'next/link'
import type { Work, WorkStep } from '@/content/types'
import { Cover, Grid, Section, Tile } from '@/components/ds'

/** Image, or the big number tile. Nothing at all when the step has neither (no empty boxes). */
function StepMedia({ step, big }: { step: WorkStep; big?: string }) {
  if (step.image) {
    return (
      <div data-step-media className="relative h-56 overflow-hidden rounded-media md:h-64">
        <Image src={step.image} alt="" fill sizes="(min-width: 768px) 60vw, 100vw" className="object-cover" />
      </div>
    )
  }
  if (big) {
    return (
      <div data-step-media>
        <Tile tone="dark" className="flex h-56 items-center justify-center md:h-64">
          <span className="text-hero font-semibold tabular-nums">{big}</span>
        </Tile>
      </div>
    )
  }
  return null
}

export function WorkDetail({ work, next }: { work: Work; next: Work | null }) {
  const facts = [
    ['Role', work.facts.role],
    ['Team', work.facts.team],
    ['Tools', work.facts.tools],
    ['Result', work.facts.result],
  ] as const
  const steps = [
    ['Problem', work.steps.problem, undefined],
    ['What I did', work.steps.did, undefined],
    ['Result', work.steps.result, work.steps.result.bigNumber],
  ] as const

  return (
    <article>
      <Grid className="pt-12 pb-12 md:pt-20 md:pb-14">
        <div className="md:col-span-9">
          <p className="text-body font-semibold text-muted-2 md:text-eyebrow">
            {work.company} · {work.year}
          </p>
          <h1 className="mt-4 text-headline-sm font-semibold text-balance md:text-headline">{work.title}</h1>
          <p className="mt-6 text-intro text-muted-2">{work.summary}</p>
        </div>
      </Grid>

      <Grid className="pb-20 md:pb-28">
        <Cover image={work.cover} alt={`${work.title} cover`} fallback={work.coverFallback} className="h-64 md:col-span-12 md:h-[26.25rem]" />
      </Grid>

      <Section>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-8 md:col-span-12 md:grid-cols-4">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt className="text-body-sm text-muted">{k}</dt>
              <dd className="mt-1 text-body font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section className="gap-y-20 md:gap-y-24">
        {steps.map(([label, step, big]) => {
          const hasMedia = Boolean(step.image || big)
          return (
            <div key={label} className="grid grid-cols-1 items-center gap-6 md:col-span-12 md:grid-cols-12">
              <div className={hasMedia ? 'md:col-span-4' : 'md:col-span-8'}>
                <h2 className="text-body-sm text-muted">{label}</h2>
                <p className="mt-2 text-subhead font-semibold text-balance">{step.text}</p>
              </div>
              {hasMedia ? (
                <div className="md:col-span-7 md:col-start-6">
                  <StepMedia step={step} big={big} />
                </div>
              ) : null}
            </div>
          )
        })}
      </Section>

      {next ? (
        <Section>
          <div className="flex flex-col gap-1 md:col-span-12 md:flex-row md:items-baseline md:justify-between">
            <span className="text-body text-muted">Next work</span>
            <Link
              href={`/works/${next.slug}`}
              className="rounded-md text-eyebrow font-semibold text-link underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-blue focus-visible:outline-none"
            >
              {next.title} →
            </Link>
          </div>
        </Section>
      ) : null}
    </article>
  )
}
