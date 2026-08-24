import { Reveal } from 'warm-motion'

type SectionHeaderProps = {
  numeral: string
  label: string
  title: string
}

/**
 * Ledger-style section opener: index numeral and category label sitting on a
 * full-width hairline rule, with the display title beneath.
 */
export function SectionHeader({ numeral, label, title }: SectionHeaderProps) {
  return (
    <Reveal rise={false}>
      <div className="flex items-baseline justify-between gap-6 border-b border-hairline pb-4">
        <span aria-hidden className="font-mono text-mono-ish tabular-nums text-muted">
          {numeral}
        </span>
        <span className="font-mono text-mono-ish uppercase text-gold">{label}</span>
      </div>
      <h2 className="lit mt-10 max-w-3xl font-display text-h1 text-balance">{title}</h2>
    </Reveal>
  )
}
