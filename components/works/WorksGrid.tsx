import Link from 'next/link'
import type { Work } from '@/content/types'
import { Cover } from '@/components/ds'

/** Equal cards: 1-up, 2-up, 3-up. Title + tag only. */
export function WorksGrid({ works }: { works: Work[] }) {
  return (
    <ul className="grid grid-cols-1 gap-x-6 gap-y-14 md:col-span-12 md:grid-cols-2 lg:grid-cols-3">
      {works.map((work) => (
        <li key={work.slug}>
          <Link
            href={`/works/${work.slug}`}
            className="group block rounded-tile motion-safe:transition-transform motion-safe:duration-100 motion-safe:ease-out motion-safe:active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-4 focus-visible:outline-none"
          >
            <Cover
              image={work.cover}
              alt={`${work.title} cover`}
              fallback={work.coverFallback}
              className="aspect-[4/3] motion-safe:transition-opacity motion-safe:duration-200 group-hover:opacity-90"
            />
            <h2 className="mt-5 text-eyebrow font-semibold text-balance">{work.title}</h2>
            <p className="mt-1 text-body-sm text-muted-2">{work.tag}</p>
          </Link>
        </li>
      ))}
    </ul>
  )
}
