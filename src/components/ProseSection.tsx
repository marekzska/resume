import { useTranslation } from 'react-i18next'
import { Reveal } from 'warm-motion'
import { cn } from '@/lib/cn'
import { REVEAL_STAGGER } from '@/lib/motion'
import { SectionHeader } from '@/components/SectionHeader'

const PARAGRAPHS = ['p1', 'p2', 'p3']

const EVERYDAY_STACK = [
  'React',
  'TypeScript',
  'Next.js',
  'Tailwind',
  'TanStack Query',
  'TanStack Table',
  'React Hook Form + Zod',
  'Playwright',
  'Vite',
]

type ProseSectionProps = {
  ns: 'approach' | 'about'
  numeral: string
}

export function ProseSection({ ns, numeral }: ProseSectionProps) {
  const { t } = useTranslation()
  const flip = ns === 'about'

  const quoteBlock = (
    <Reveal
      delay={REVEAL_STAGGER}
      className={cn('lg:col-span-4', flip ? 'lg:text-left' : 'lg:text-right')}
    >
      <p className="font-mono text-mono-ish uppercase text-gold">{t(`${ns}.quoteLabel`)}</p>
      <p className="mt-4 font-display text-h2 text-parchment lg:text-h1">{t(`${ns}.quote`)}</p>
      <span aria-hidden className={cn('mt-6 block h-px w-12 bg-gold', !flip && 'lg:ml-auto')} />
    </Reveal>
  )

  const proseBlock = (
    <div className="space-y-6 lg:col-span-7">
      {PARAGRAPHS.map((paragraph, index) => (
        <Reveal key={paragraph} delay={index * REVEAL_STAGGER}>
          <p className="font-sans text-body text-muted">{t(`${ns}.${paragraph}`)}</p>
        </Reveal>
      ))}
    </div>
  )

  return (
    <section id={ns} className="px-gutter py-section">
      <div className="mx-auto max-w-6xl">
        <SectionHeader numeral={numeral} label={t(`${ns}.label`)} title={t(`${ns}.title`)} />

        <div className="mt-12 grid grid-cols-1 gap-y-10 lg:grid-cols-12 lg:items-center lg:gap-x-16">
          {flip ? proseBlock : quoteBlock}
          {flip ? quoteBlock : proseBlock}
        </div>

        {ns === 'approach' && <StackStrip />}
      </div>
    </section>
  )
}

function StackStrip() {
  const { t } = useTranslation()

  return (
    <Reveal>
      <div className="mt-16 grid grid-cols-1 gap-y-4 border-t border-hairline pt-6 lg:grid-cols-12 lg:gap-x-16">
        <p className="font-mono text-mono-ish uppercase text-gold lg:col-span-4">
          {t('approach.stack.label')}
        </p>
        <div className="lg:col-span-7">
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {EVERYDAY_STACK.map((item) => (
              <li key={item} className="font-mono text-mono-ish uppercase text-parchment/80">
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-4 font-sans text-small text-muted">{t('approach.stack.learning')}</p>
        </div>
      </div>
    </Reveal>
  )
}
