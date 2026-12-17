import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { profile } from '@/content/profile'
import { siteUrl } from '@/lib/site'
import { Nav } from '@/components/ds'
import './globals.css'

const inter = Inter({ variable: '--font-inter', subsets: ['latin', 'vietnamese'] })

const { name, role, oneLiner, shortName } = profile.person
const title = `${name} — ${role}`

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: title, template: `%s · ${name}` },
  description: oneLiner,
  openGraph: { title, description: oneLiner, type: 'website' },
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body className="flex min-h-full flex-col text-body">
        <Nav shortName={shortName} />
        <main className="flex-1">{children}</main>
      </body>
    </html>
  )
}
