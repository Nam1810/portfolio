import Link from 'next/link'
import type { Work } from '@/content/types'
import { Cover } from '@/components/ds'
import { cn } from '@/lib/utils'

/** First work featured full width, rest in pairs. Title + tag only. */
export function WorksGrid({ works }: { works: Work[] }) {
  return (
    <ul className="grid grid-cols-1 gap-x-6 gap-y-14 md:col-span-12 md:grid-cols-12">
      {works.map((work, i) => (
        <li key={work.slug} className={i === 0 ? 'md:col-span-12' : 'md:col-span-6'}>
          <Link
            href={`/works/${work.slug}`}
            className="group block rounded-tile motion-safe:transition-transform motion-safe:duration-100 motion-safe:ease-out motion-safe:active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-4 focus-visible:outline-none"
          >
            <Cover
              image={work.cover}
              alt={`${work.title} cover`}
              fallback={work.coverFallback}
              className={cn(
                'motion-safe:transition-opacity motion-safe:duration-200 group-hover:opacity-90',
                i === 0 ? 'h-64 md:h-[380px]' : 'h-56 md:h-[280px]',
              )}
            />
            <div className="mt-4 flex items-baseline justify-between gap-4">
              <h2 className="text-eyebrow font-semibold">{work.title}</h2>
              <span className="shrink-0 text-body-sm text-muted">{work.tag}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}
