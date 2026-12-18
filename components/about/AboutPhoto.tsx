'use client'

import { useState, type CSSProperties } from 'react'
import type { Person } from '@/content/types'
import { CursorBubble, Portrait, Tilt } from '@/components/ds'
import type { PhotoFit } from '@/lib/photo'

/** Photo that tilts, flips on click, and has a cursor bubble per side. */
export function AboutPhoto({ person, fit, className }: { person: Person; fit?: PhotoFit; className?: string }) {
  const [backShown, setBackShown] = useState(false)
  const photo = (
    <Tilt>
      <Portrait
        src={person.portrait}
        alt={`Portrait of ${person.name}`}
        initials={person.shortName[0]}
        back={person.portraitBack}
        fit={fit}
        onArrive={setBackShown}
      />
    </Tilt>
  )
  return (
    <div className={className} style={{ '--photo-left': fit?.card?.left ?? '0%' } as CSSProperties}>
      {person.portraitBubble ? (
        <CursorBubble text={(backShown && person.portraitBack?.bubble) || person.portraitBubble} tap hint>{photo}</CursorBubble>
      ) : (
        photo
      )}
    </div>
  )
}
