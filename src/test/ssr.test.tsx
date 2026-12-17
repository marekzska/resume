import { describe, it, expect } from 'vitest'
import { render } from '@/entry-server'
import en from '@/locales/en.json'
import sk from '@/locales/sk.json'

// React escapes text content (' → &#x27;), so compare against the escaped copy;
// strip tags first so copy split across inline spans (the hero h1) still matches.
const esc = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/'/g, '&#x27;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const textOf = (html: string) => html.replace(/<[^>]*>/g, '')

// Guards the whole SEO story: the prerendered HTML must carry the real content,
// fully visible (no framer-motion `opacity:0` pinning from entrance animations).
describe('prerender entry (entry-server)', () => {
  it('renders complete EN content server-side', async () => {
    const html = await render('en')
    expect(textOf(html)).toContain(`${en.hero.line1} ${en.hero.line2}`)
    expect(html).toContain(esc(en.contact.title))
    expect(html).not.toMatch(/opacity:\s*0[;"]/)
  })

  it('renders complete SK content server-side', async () => {
    const html = await render('sk')
    expect(textOf(html)).toContain(`${sk.hero.line1} ${sk.hero.line2}`)
    expect(html).toContain(esc(sk.contact.title))
    expect(html).not.toMatch(/opacity:\s*0[;"]/)
  })
})
