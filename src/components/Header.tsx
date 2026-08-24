import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { useScrolled } from '@/hooks/useScrolled'
import { LanguageToggle } from '@/components/LanguageToggle'

const SECTION_IDS = ['work', 'approach', 'about', 'contact']

export function Header() {
  const { t } = useTranslation()
  const scrolled = useScrolled()

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300',
        scrolled
          ? 'border-hairline bg-canvas-raised/75 backdrop-blur-md'
          : 'border-transparent',
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between py-5 px-gutter lg:px-0">
        <a href="#hero" className="font-display text-body lowercase text-parchment">
          marek žiška
        </a>
        {/* CSS fade (`.nav-fade`) instead of framer, so the prerendered header is visible without JS. */}
        <div className="nav-fade flex items-center gap-6">
          <nav className="flex items-center gap-6">
            {SECTION_IDS.map((id) => (
              <a
                key={id}
                href={`#${id}`}
                className={cn(
                  'link-underline font-sans text-small text-muted transition-colors hover:text-parchment',
                  // On small screens only the contact link fits next to the logo and toggle.
                  id !== 'contact' && 'hidden md:inline',
                )}
              >
                {t(`nav.${id}`)}
              </a>
            ))}
          </nav>
          <LanguageToggle />
        </div>
      </div>
    </header>
  )
}
