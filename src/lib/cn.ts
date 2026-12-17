import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Teach tailwind-merge this project's custom font-size tokens; otherwise it
// mistakes `text-small` etc. for text *colors* and silently drops them when a
// real color class (`text-muted`) appears in the same cn() call.
const merge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        'text-display',
        'text-h1',
        'text-email',
        'text-lead',
        'text-body',
        'text-small',
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return merge(clsx(inputs))
}
