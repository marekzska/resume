export type CaseFact = {
  /** Language-neutral figure, e.g. "87" or "20+". */
  value: string
  /** Key into `work.<case>.facts.*` for the localized label. */
  labelKey: string
}

export type CaseStudy = {
  key: 'cmms' | 'b2b' | 'eshop'
  facts: CaseFact[]
  stack: string[]
}

// NDA'd platforms: everything here is structural shape (counts, stack), sourced
// from the walkthrough notes — no client names, no screenshots, no links.
export const cases: CaseStudy[] = [
  {
    key: 'cmms',
    facts: [
      { value: '87', labelKey: 'parks' },
      { value: '800', labelKey: 'tenants' },
      { value: '8', labelKey: 'roles' },
      { value: '14', labelKey: 'columns' },
      { value: '6', labelKey: 'states' },
    ],
    stack: ['React', 'TypeScript', 'Vite', 'Emotion', 'MapLibre GL'],
  },
  {
    key: 'b2b',
    facts: [
      { value: '17', labelKey: 'resources' },
      { value: '20+', labelKey: 'screens' },
      { value: '3', labelKey: 'tiers' },
      { value: '12', labelKey: 'columns' },
      { value: '5', labelKey: 'states' },
    ],
    stack: ['React', 'TypeScript', 'TanStack Query', 'React Hook Form', 'Zod', 'Tailwind', 'Radix UI'],
  },
  {
    key: 'eshop',
    facts: [
      { value: '2', labelKey: 'surfaces' },
      { value: '4', labelKey: 'views' },
      { value: '8', labelKey: 'forms' },
      { value: '3', labelKey: 'checkout' },
    ],
    stack: ['Next.js', 'TypeScript', 'Tailwind', 'Sentry', 'Headless CMS'],
  },
]
