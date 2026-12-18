import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { profile } from '@/content/profile'
import { siteUrl } from '@/lib/site'
import { Footer, Nav } from '@/components/ds'
import { getBuildTime } from '@/lib/now'
import './globals.css'

// no preload: Apple devices use their own SF font and would download it for nothing
const inter = Inter({ variable: '--font-inter', subsets: ['latin', 'vietnamese'], preload: false })

const { name, role, oneLiner, brand, email, linkedin, credit } = profile.person
const title = `${name} — ${role}`

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: title, template: `%s · ${name}` },
  description: oneLiner,
  openGraph: { title, description: oneLiner, type: 'website' },
}

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  const year = (await getBuildTime()).slice(0, 4)
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body className="flex min-h-full flex-col text-body">
        <Nav shortName={brand} />
        <main className="relative z-10 flex-1 bg-paper shadow-lift">{children}</main>
        <Footer name={name} email={email} linkedin={linkedin} year={year} credit={credit} />
      </body>
    </html>
  )
}
