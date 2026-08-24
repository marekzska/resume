import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Reveal } from 'warm-motion'
import { SectionHeader } from '@/components/SectionHeader'

// The console (TanStack Table + RHF + Zod) lives in its own chunk, fetched only
// when the section scrolls near — the initial bundle stays demo-free.
const AdminConsole = lazy(() => import('@/components/AdminConsole'))

export function AdminDemo() {
  const { t } = useTranslation()
  const frameRef = useRef<HTMLDivElement>(null)
  // No IntersectionObserver (ancient browsers only) → load immediately; the
  // check is a lazy initializer so SSR still renders the placeholder frame.
  const [near, setNear] = useState(
    () => typeof window !== 'undefined' && !('IntersectionObserver' in window),
  )

  useEffect(() => {
    const el = frameRef.current
    if (!el || near) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true)
          io.disconnect()
        }
      },
      { rootMargin: '600px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [near])

  return (
    <section id="proof" className="px-gutter py-section">
      <div className="mx-auto max-w-6xl">
        <SectionHeader numeral="02" label={t('proof.label')} title={t('proof.title')} />
        <Reveal>
          <p className="mt-6 max-w-2xl font-sans text-body text-muted">{t('proof.intro')}</p>
        </Reveal>
        <div ref={frameRef} className="mt-14">
          {near ? (
            <Suspense fallback={<ConsoleFrame />}>
              <AdminConsole />
            </Suspense>
          ) : (
            <ConsoleFrame />
          )}
        </div>
        <Reveal>
          <p className="mt-6 font-mono text-mono-ish uppercase text-muted">
            {t('proof.note')}{' '}
            <a
              href="https://github.com/marekzska/resume"
              target="_blank"
              rel="noreferrer"
              aria-label={`${t('proof.noteLink')} ${t('a11y.newTab')}`}
              className="link-underline text-parchment/80 transition-colors hover:text-parchment"
            >
              {t('proof.noteLink')}
            </a>
          </p>
        </Reveal>
      </div>
    </section>
  )
}

/** Same footprint as the loaded console, so the swap-in causes no layout shift. */
function ConsoleFrame() {
  return (
    <div
      aria-hidden
      className="min-h-[560px] rounded-md border border-hairline bg-canvas-raised lg:min-h-[520px]"
    />
  )
}
