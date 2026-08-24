import { ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Reveal } from 'warm-motion'
import { sites } from '@/data/sites'
import { SectionHeader } from '@/components/SectionHeader'

export function Sites() {
  const { t } = useTranslation()

  return (
    <section id="sites" className="px-gutter py-section">
      <div className="mx-auto max-w-6xl">
        <SectionHeader numeral="03" label={t('sites.label')} title={t('sites.title')} />
        <Reveal>
          <p className="mt-6 max-w-2xl font-sans text-body text-muted">{t('sites.intro')}</p>
        </Reveal>
        <div className="mt-12">
          {sites.map((site) => (
            <Reveal key={site.key} rise={false}>
              <article className="group grid grid-cols-1 items-baseline gap-x-10 gap-y-3 border-t border-hairline py-8 md:grid-cols-12">
                <div className="md:col-span-3">
                  <a
                    href={site.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${site.name} — ${t('sites.viewSite')} ${t('a11y.newTab')}`}
                    className="inline-flex items-baseline gap-2"
                  >
                    <h3 className="lit link-underline font-display text-h2">{site.name}</h3>
                    <ArrowUpRight
                      aria-hidden
                      className="size-4 shrink-0 text-muted transition duration-300 group-hover:text-ember motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1"
                    />
                  </a>
                </div>
                <p className="font-sans text-body text-muted md:col-span-6">
                  {t(`sites.${site.key}.desc`)}
                </p>
                <ul className="flex flex-wrap gap-x-4 gap-y-1 md:col-span-3 md:justify-end">
                  {site.stack.map((tag) => (
                    <li key={tag} className="font-mono text-mono-ish uppercase text-muted">
                      {tag}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
