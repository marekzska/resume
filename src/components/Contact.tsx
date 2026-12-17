import { useTranslation } from 'react-i18next'
import { useMagnetic } from 'warm-motion'

const EMAIL = 'marekzska@gmail.com'

const PROFILES = [
  { key: 'github', url: 'https://github.com/marekzska' },
  { key: 'linkedin', url: 'https://www.linkedin.com/in/marekzska/' },
]

export function Contact() {
  const { t } = useTranslation()
  const magneticRef = useMagnetic<HTMLAnchorElement>()

  return (
    <section id="contact" className="flex min-h-dvh flex-col justify-end px-gutter pb-gutter">
      <div data-ink className="transition-colors duration-200">
        <h2 className="font-display text-h1">{t('contact.title')}</h2>
        <a
          ref={magneticRef}
          href={`mailto:${EMAIL}`}
          className="link-underline mt-4 inline-block font-display text-email"
        >
          {EMAIL}
        </a>
        <ul className="mt-10 flex gap-x-8 font-sans text-lead">
          {PROFILES.map((profile) => (
            <li key={profile.key}>
              <a
                href={profile.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`${t(`contact.${profile.key}`)} ${t('a11y.newTab')}`}
                className="link-underline inline-block py-2"
              >
                {t(`contact.${profile.key}`)}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
