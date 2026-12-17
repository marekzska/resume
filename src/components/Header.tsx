import { useTranslation } from 'react-i18next'
import { LanguageToggle } from '@/components/LanguageToggle'

export function Header() {
  const { t } = useTranslation()

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-gutter py-6">
      <a href="#hero" data-ink className="font-display text-lead transition-colors duration-200">
        Marek Žiška
      </a>
      <div
        data-ink
        className="nav-fade flex items-center gap-6 font-sans text-body transition-colors duration-200"
      >
        <a href="#contact" className="link-underline py-2">
          {t('nav.contact')}
        </a>
        <LanguageToggle />
      </div>
    </header>
  )
}
