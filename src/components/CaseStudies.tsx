import { useTranslation } from 'react-i18next'
import { Reveal } from 'warm-motion'
import { cases, type CaseStudy } from '@/data/cases'
import { SectionHeader } from '@/components/SectionHeader'

export function CaseStudies() {
  const { t } = useTranslation()

  return (
    <section id="work" className="px-gutter py-section">
      <div className="mx-auto max-w-6xl">
        <SectionHeader numeral="01" label={t('work.label')} title={t('work.title')} />
        <Reveal>
          <p className="mt-6 max-w-2xl font-sans text-body text-muted">{t('work.intro')}</p>
        </Reveal>
        <div className="mt-16">
          {cases.map((item) => (
            <CaseItem key={item.key} item={item} />
          ))}
        </div>
      </div>
    </section>
  )
}

function CaseItem({ item }: { item: CaseStudy }) {
  const { t } = useTranslation()

  return (
    <Reveal rise={false}>
      <article className="grid grid-cols-1 gap-y-10 border-t border-hairline py-14 lg:grid-cols-12 lg:gap-x-16">
        <div className="lg:col-span-7">
          <p className="font-mono text-mono-ish uppercase text-gold">{t(`work.${item.key}.domain`)}</p>
          <h3 className="lit mt-4 font-display text-h2 text-balance lg:text-[2.375rem] lg:leading-[1.15]">
            {t(`work.${item.key}.title`)}
          </h3>
          <p className="mt-6 font-sans text-body text-muted">{t(`work.${item.key}.p1`)}</p>
          <p className="mt-5 font-sans text-body text-muted">
            <span className="text-parchment">{t('work.hardLabel')}: </span>
            {t(`work.${item.key}.p2`)}
          </p>
          <ul className="mt-7 flex flex-wrap gap-x-4 gap-y-1">
            {item.stack.map((tag) => (
              <li key={tag} className="font-mono text-mono-ish uppercase text-muted">
                {tag}
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-4 lg:col-start-9">
          <ul>
            {item.facts.map((fact) => (
              <li
                key={fact.labelKey}
                className="flex items-baseline justify-between gap-6 border-b border-hairline py-3.5"
              >
                <span className="font-display text-h2 tabular-nums text-parchment">{fact.value}</span>
                <span className="text-right font-mono text-mono-ish uppercase text-muted">
                  {t(`work.${item.key}.facts.${fact.labelKey}`)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </article>
    </Reveal>
  )
}
