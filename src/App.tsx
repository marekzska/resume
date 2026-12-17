import { useTranslation } from 'react-i18next'
import { Analytics } from '@vercel/analytics/react'
import { Contact } from '@/components/Contact'
import { Header } from '@/components/Header'
import { Stage } from '@/components/Stage'

function App() {
  const { t } = useTranslation()

  return (
    <>
      <a
        href="#contact"
        className="sr-only font-sans text-small text-parchment focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-sm focus:bg-canvas focus:px-4 focus:py-2"
      >
        {t('a11y.skip')}
      </a>
      <Header />
      <main id="main">
        <Stage />
        <Contact />
      </main>
      <Analytics />
    </>
  )
}

export default App
