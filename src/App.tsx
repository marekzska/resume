import { useTranslation } from 'react-i18next'
import { Analytics } from '@vercel/analytics/react'
import { Spotlight } from '@/components/Spotlight'
import { Atmosphere } from '@/components/Atmosphere'
import { Header } from '@/components/Header'
import { Hero } from '@/components/Hero'
import { CaseStudies } from '@/components/CaseStudies'
import { AdminDemo } from '@/components/AdminDemo'
import { Sites } from '@/components/Sites'
import { ProseSection } from '@/components/ProseSection'
import { Contact } from '@/components/Contact'

// No app-level LazyMotion/MotionConfig: the site's own entrances are CSS, and
// warm-motion's primitives are self-contained (they bring their own LazyMotion
// and respect reduced motion themselves).
function App() {
  const { t } = useTranslation()

  return (
    <>
      <a
        href="#main"
        className="sr-only font-sans text-small text-parchment focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-sm focus:bg-canvas focus:px-4 focus:py-2"
      >
        {t('a11y.skip')}
      </a>
      <Spotlight />
      <Atmosphere />
      <Header />
      <main id="main">
        <Hero />
        <CaseStudies />
        <AdminDemo />
        <Sites />
        <ProseSection ns="approach" numeral="04" />
        <ProseSection ns="about" numeral="05" />
        <Contact />
      </main>
      <Analytics />
    </>
  )
}

export default App
