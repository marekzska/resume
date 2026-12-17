import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { pathForLang, type Lang } from '@/lib/i18n'

const LANGS: { code: Lang; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'sk', label: 'SK' },
]

/**
 * Each language is a real, prerendered URL (`/` and `/sk/`), so the toggle is a
 * pair of links crawlers can follow — not a client-side state switch. The
 * cross-page fade comes from the CSS `@view-transition` rule where supported.
 */
export function LanguageToggle() {
  const { i18n, t } = useTranslation()
  const current = i18n.resolvedLanguage

  return (
    <nav aria-label={t('a11y.langSwitch')} className="flex items-center gap-2">
      {LANGS.map((lang, index) => (
        <span key={lang.code} className="flex items-center gap-2">
          {index > 0 && (
            <span aria-hidden className="opacity-50">
              /
            </span>
          )}
          <a
            href={pathForLang(lang.code)}
            aria-current={current === lang.code ? 'page' : undefined}
            onClick={(event) => {
              if (lang.code === current) {
                event.preventDefault()
                return
              }
              // Keep the reader's place when a section is anchored.
              if (window.location.hash) {
                event.preventDefault()
                window.location.assign(pathForLang(lang.code) + window.location.hash)
              }
            }}
            className={cn(
              'py-2 transition-opacity',
              current !== lang.code && 'opacity-75 hover:opacity-100',
            )}
          >
            {lang.label}
          </a>
        </span>
      ))}
    </nav>
  )
}
