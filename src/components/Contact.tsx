import { Mail } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Reveal, useMagnetic } from 'warm-motion'
import { Button } from '@/components/Button'
import { SectionHeader } from '@/components/SectionHeader'
import { REVEAL_STAGGER } from '@/lib/motion'

const EMAIL = 'marekzska@gmail.com'

const PROFILES = [
  { key: 'github', url: 'https://github.com/marekzska' },
  { key: 'linkedin', url: 'https://www.linkedin.com/in/marekzska/' },
]

export function Contact() {
  const { t } = useTranslation()
  const magneticRef = useMagnetic<HTMLAnchorElement>()

  return (
    <section id="contact" className="px-gutter py-section">
      <div className="mx-auto max-w-6xl">
        <SectionHeader numeral="06" label={t('contact.label')} title={t('contact.title')} />
        <Reveal delay={REVEAL_STAGGER}>
          <p className="mt-6 max-w-2xl font-sans text-lead text-muted">{t('contact.line')}</p>
        </Reveal>
        <Reveal delay={REVEAL_STAGGER * 2}>
          <div className="mt-10">
            <Button ref={magneticRef} href={`mailto:${EMAIL}`}>
              <Mail aria-hidden className="size-4" />
              {t('contact.email')}
            </Button>
          </div>
        </Reveal>
        <Reveal delay={REVEAL_STAGGER * 3}>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 font-sans text-small">
            {PROFILES.map((profile) => (
              <li key={profile.key}>
                <a
                  href={profile.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${t(`contact.${profile.key}`)} ${t('a11y.newTab')}`}
                  className="link-underline text-muted transition-colors hover:text-parchment"
                >
                  {t(`contact.${profile.key}`)}
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
