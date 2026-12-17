import { createCn } from 'cn/config'

// Apple type tokens (app/globals.css) are font sizes, not colors: register them so
// merging keeps `text-body` next to `text-ink` and lets it override shadcn's `text-sm`.
// Add new size tokens here when adding them to globals.css.
export const cn = createCn({
  extend: {
    classGroups: {
      'font-size': [
        { text: ['hero', 'hero-sm', 'headline', 'headline-sm', 'subhead', 'eyebrow', 'intro', 'body', 'body-sm', 'caption'] },
      ],
    },
  },
})
