import { describe, it, expect } from 'vitest'
import i18n, { langFromPath, pathForLang } from './i18n'

describe('i18n side-effects', () => {
  it('syncs <html lang> and document.title on language change', async () => {
    await i18n.changeLanguage('sk')
    expect(document.documentElement.lang).toBe('sk')
    expect(document.title).toBe('Marek Žiška — React vývojár pre admin a back-office systémy')

    await i18n.changeLanguage('en')
    expect(document.documentElement.lang).toBe('en')
    expect(document.title).toBe('Marek Žiška — React Developer for Admin & Back-Office Systems')
  })
})

describe('path ↔ language mapping', () => {
  it('derives the language from the URL path', () => {
    expect(langFromPath('/')).toBe('en')
    expect(langFromPath('/sk')).toBe('sk')
    expect(langFromPath('/sk/')).toBe('sk')
    expect(langFromPath('/skewed')).toBe('en')
  })

  it('maps languages back to their canonical paths', () => {
    expect(pathForLang('en')).toBe('/')
    expect(pathForLang('sk')).toBe('/sk/')
  })
})
