import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from '@/locales/en.json'
import sk from '@/locales/sk.json'

export type Lang = 'en' | 'sk'

/**
 * Language is carried by the URL (`/` = en, `/sk/` = sk), not localStorage:
 * both variants are prerendered to real pages so crawlers can index each one
 * (with hreflang pairs in the head). The client boots into whichever language
 * the current path says, so hydration always matches the prerendered HTML.
 */
export const langFromPath = (pathname: string): Lang =>
  pathname === '/sk' || pathname.startsWith('/sk/') ? 'sk' : 'en'

export const pathForLang = (lang: Lang): string => (lang === 'sk' ? '/sk/' : '/')

const initialLng: Lang =
  typeof window === 'undefined' ? 'en' : langFromPath(window.location.pathname)

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    sk: { translation: sk },
  },
  lng: initialLng,
  fallbackLng: 'en',
  supportedLngs: ['en', 'sk'],
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
})

// The prerendered head is already correct per URL; this keeps the document in
// sync if the language ever changes at runtime (tests, dev without prerender).
const syncDocument = () => {
  if (typeof document === 'undefined') return
  document.documentElement.lang = i18n.resolvedLanguage ?? 'en'
  document.title = i18n.t('meta.title')
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute('content', i18n.t('meta.description'))
}

i18n.on('languageChanged', syncDocument)
syncDocument()

export default i18n
