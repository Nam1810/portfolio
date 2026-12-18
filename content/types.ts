export interface Person {
  name: string
  shortName: string
  /** nav wordmark, e.g. 'Lz Nam' */
  brand: string
  /** site credit in the footer (Vietnamese): `text name`, name links to url, bubble pops up on hover */
  credit: { text: string; name: string; url: string; bubble: string }
  role: string
  location: string
  /** true → blinking green 'available' dot in hero */
  available: boolean
  /** hero line next to the location pin, e.g. 'Open to relocation' */
  openTo: string
  oneLiner: string
  bio: string
  portrait: string | null
  /** other side of the About photo, shown after a click spins it over; null/absent → no flip */
  portraitBack?: { src: string; alt: string; bubble?: string } | null
  /** chat bubble (Vietnamese) that pops out of the cursor over the About photo; absent → none; portraitBack.bubble replaces it on the other side */
  portraitBubble?: string
  email: string
  linkedin: string
  cvUrl: string | null
}

export interface Experience {
  company: string
  shortName: string
  role: string
  /** YYYY-MM */
  start: string
  /** YYYY-MM, or null = current job */
  end: string | null
  location: string
  /** hex color */
  accent: string
  logo?: string
  /** short points behind the timeline's dropdown button; omitted → no button */
  details?: string[]
}

export interface Language {
  name: string
  levelLabel: string
  /** big greeting in that language; `lang` = its code ('vi', 'en', 'ja'); `bubble` pops up on hover or tap */
  hello: { text: string; lang: string; bubble: string }
  /** ISO 3166 country code for the flag icon (country-flag-icons), e.g. 'VN'; omitted → none */
  flag?: string
}

export interface Education {
  title: string
  subtitle: string
  dates: string
  /** local image path; omitted → text only */
  logo?: string
  /** short points behind the timeline's dropdown button; omitted → no button */
  details?: string[]
}

export interface WorkStep {
  text: string
  image?: string
}

export interface Work {
  slug: string
  title: string
  summary: string
  tag: string
  company: string
  year: number
  placeholder: boolean
  cover?: string
  coverFallback: { text: string; color: string }
  facts: { role: string; team: string; tools: string; result: string }
  steps: {
    problem: WorkStep
    did: WorkStep
    result: WorkStep & { bigNumber?: string }
  }
}

export interface Profile {
  person: Person
  experience: Experience[]
  skills: string[]
  homeSkills: string[]
  softSkills: string[]
  languages: Language[]
  education: Education[]
  works: Work[]
}
