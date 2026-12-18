'use client'

import { useState } from 'react'
import type { Person } from '@/content/types'
import { CursorBubble, Portrait, Tilt } from '@/components/ds'

/** Photo that tilts, flips on click, and has a cursor bubble per side. */
export function AboutPhoto({ person, className }: { person: Person; className?: string }) {
  const [backShown, setBackShown] = useState(false)
  const photo = (
    <Tilt>
      <Portrait
        src={person.portrait}
        alt={`Portrait of ${person.name}`}
        initials={person.shortName[0]}
        back={person.portraitBack}
        onArrive={setBackShown}
      />
    </Tilt>
  )
  if (!person.portraitBubble) return <div className={className}>{photo}</div>
  return (
    <CursorBubble text={(backShown && person.portraitBack?.bubble) || person.portraitBubble} className={className}>
      {photo}
    </CursorBubble>
  )
}
