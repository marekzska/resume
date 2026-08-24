export type Site = {
  key: 'askura' | 'almiro' | 'aplik'
  name: string
  url: string
  stack: string[]
}

export const sites: Site[] = [
  {
    key: 'askura',
    name: 'Askura',
    url: 'https://www.askura.cz',
    stack: ['Next.js', 'TypeScript', 'Tailwind', 'CMS'],
  },
  {
    key: 'almiro',
    name: 'Almiro',
    url: 'https://www.almiro.org/cs',
    stack: ['Next.js', 'TypeScript', 'i18n', 'Tailwind'],
  },
  {
    key: 'aplik',
    name: 'Aplik',
    url: 'https://aplik.sk',
    stack: ['React', 'TypeScript', 'Vite'],
  },
]
