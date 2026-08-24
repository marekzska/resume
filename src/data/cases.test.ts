import { describe, it, expect } from 'vitest'
import { cases } from './cases'
import { sites } from './sites'
import en from '../locales/en.json'
import sk from '../locales/sk.json'

type CaseCopy = Record<
  string,
  { domain?: string; title?: string; p1?: string; p2?: string; facts?: Record<string, string> } | undefined
>
type SiteCopy = Record<string, { desc?: string } | undefined>

describe('case-study data ↔ locale parity', () => {
  for (const item of cases) {
    for (const locale of [
      ['en', en.work as CaseCopy],
      ['sk', sk.work as CaseCopy],
    ] as const) {
      const [name, copy] = locale
      it(`has complete ${name} copy for "${item.key}"`, () => {
        const entry = copy[item.key]
        for (const field of ['domain', 'title', 'p1', 'p2'] as const) {
          expect(entry?.[field], `missing ${name}.work.${item.key}.${field}`).toBeTruthy()
        }
        for (const fact of item.facts) {
          expect(
            entry?.facts?.[fact.labelKey],
            `missing ${name}.work.${item.key}.facts.${fact.labelKey}`,
          ).toBeTruthy()
        }
      })
    }
  }
})

describe('site data ↔ locale parity', () => {
  for (const site of sites) {
    it(`has en + sk descriptions for "${site.key}"`, () => {
      expect((en.sites as SiteCopy)[site.key]?.desc, `missing en.sites.${site.key}.desc`).toBeTruthy()
      expect((sk.sites as SiteCopy)[site.key]?.desc, `missing sk.sites.${site.key}.desc`).toBeTruthy()
    })
  }
})
