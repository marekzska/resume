import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'

const FACT_KEYS = ['stack', 'platforms', 'location'] as const

/**
 * Entrances are pure CSS (`.hero-rise`), not framer-motion: the prerendered
 * HTML ships fully visible for crawlers, the h1 paints immediately (LCP), and
 * the supporting lines rise in at first paint without waiting for hydration.
 */
export function Hero() {
  const { t } = useTranslation()

  return (
    <section id="hero" className="flex min-h-dvh flex-col justify-center px-gutter pb-16 pt-28">
      <div className="mx-auto w-full max-w-6xl">
        <p className="hero-rise font-mono text-mono-ish uppercase text-muted">
          {t('hero.eyebrow')}
        </p>
        <h1 className="lit mt-8 max-w-5xl font-display text-display text-balance">
          {/* Words wrapped in nowrap spans: lines may break only at spaces, never
              inside a hyphenated word ("Front-\nend" looked broken on mobile). */}
          {t('hero.headline')
            .split(' ')
            .map((word, index) => (
              <Fragment key={index}>
                {index > 0 && ' '}
                <span className="whitespace-nowrap">{word}</span>
              </Fragment>
            ))}
        </h1>
        <p className="hero-rise hero-rise-2 mt-10 max-w-2xl font-sans text-lead text-muted">
          {t('hero.lead')}
        </p>
        <ul className="hero-rise hero-rise-3 mt-14 flex flex-wrap gap-x-10 gap-y-3 border-t border-hairline pt-5">
          {FACT_KEYS.map((key) => (
            <li key={key} className="font-mono text-mono-ish uppercase text-parchment/70">
              {t(`hero.facts.${key}`)}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
