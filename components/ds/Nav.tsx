'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const LINKS = [
  { href: '/works', label: 'Works' },
  { href: '/about', label: 'About' },
] as const

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function Nav({ shortName }: { shortName: string }) {
  const pathname = usePathname()
  return (
    // Translucent material (apple-design §12): sticky, content scrolls under, no divider line.
    <header className="nav-material sticky top-0 z-50">
      <div className="mx-auto flex h-13 w-full max-w-page items-center justify-between px-6 md:px-14">
        <Link
          href="/"
          aria-current={pathname === '/' ? 'page' : undefined}
          className="rounded-md text-eyebrow font-semibold text-ink focus-visible:ring-2 focus-visible:ring-blue focus-visible:outline-none"
        >
          {shortName}
        </Link>
        <nav aria-label="Main">
          <ul className="-mr-3 flex text-body-sm md:text-caption">
            {LINKS.map(({ href, label }) => {
              const active = isActive(pathname, href)
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'block rounded-md px-3 py-3 focus-visible:ring-2 focus-visible:ring-blue focus-visible:outline-none motion-safe:transition-colors',
                      active ? 'text-ink' : 'text-muted hover:text-ink active:text-ink',
                    )}
                  >
                    {label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </header>
  )
}
