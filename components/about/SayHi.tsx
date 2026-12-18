import * as Flags from 'country-flag-icons/react/3x2'
import type { Language } from '@/content/types'
import { CursorBubble } from '@/components/ds'

function Flag({ code }: { code?: string }) {
  const Icon = code ? Flags[code as keyof typeof Flags] : undefined
  if (!Icon) return null
  return <Icon data-flag aria-hidden="true" className="h-3.5 w-auto rounded-[2px] shadow-sm" />
}

/** One big greeting per language; hover (or tap) and it answers. The others step back meanwhile. */
export function SayHi({ languages }: { languages: Language[] }) {
  return (
    <ul className="group/hi grid grid-cols-1 gap-10 md:col-span-12 md:grid-cols-3 md:gap-6">
      {languages.map(({ name, levelLabel, flag, hello }, i) => (
        <li key={name}>
          <CursorBubble text={hello.bubble} lang={hello.lang} icon="wave" tap hint={i === 0} className="w-fit">
            <button
              type="button"
              lang={hello.lang}
              aria-describedby={`hi-${hello.lang}`}
              className="text-subhead font-semibold whitespace-nowrap transition-colors duration-300 pointer-fine:not-hover:group-has-[button:hover]/hi:text-fill-2"
            >
              {hello.text}
            </button>
          </CursorBubble>
          <span id={`hi-${hello.lang}`} lang={hello.lang} hidden>
            {hello.bubble}
          </span>
          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
            <Flag code={flag} />
            <p className="text-body-sm font-semibold">{name}</p>
            {/* three narrow columns on tablets: level on its own line for all */}
            <p className="text-body-sm text-muted md:max-lg:basis-full">{levelLabel}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
