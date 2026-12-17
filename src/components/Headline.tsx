import type { Ref } from 'react'
import { cn } from '@/lib/cn'

type HeadlineProps = {
  ref: Ref<HTMLDivElement>
  lines: string[]
  as?: 'h1' | 'div'
  className?: string
}

export function Headline({ ref, lines, as: Tag = 'div', className }: HeadlineProps) {
  return (
    <div
      ref={ref}
      aria-hidden={Tag === 'div' || undefined}
      className={cn('absolute inset-0 flex items-end px-gutter pb-gutter', className)}
    >
      <Tag
        aria-label={Tag === 'h1' ? lines.join(' ') : undefined}
        className="pb-[0.1em] font-display text-display"
      >
        {lines.map((line) => (
          <span key={line} className="block whitespace-nowrap">
            {[...line].map((letter, index) => (
              <span key={index} data-letter>
                {letter}
              </span>
            ))}{' '}
          </span>
        ))}
      </Tag>
    </div>
  )
}
