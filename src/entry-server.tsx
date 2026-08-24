import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import i18n, { type Lang } from '@/lib/i18n'
import App from '@/App'

/**
 * Build-time prerender entry: renders the full app for one language as static
 * HTML. `scripts/prerender.mjs` injects the result into dist/index.html (en)
 * and dist/sk/index.html (sk), so crawlers get real content, not an empty
 * `#root`. The client bundle hydrates the same markup on load.
 */
export async function render(lang: Lang): Promise<string> {
  await i18n.changeLanguage(lang)
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
