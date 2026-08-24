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
    expect(textOf(html)).toContain(esc(en.hero.headline))
    expect(html).toContain(esc(en.hero.lead))
    expect(html).toContain(esc(en.work.cmms.title))
    expect(html).toContain(esc(en.work.b2b.title))
    expect(html).toContain(esc(en.work.eshop.title))
    expect(html).toContain(esc(en.contact.line))
    expect(html).not.toMatch(/opacity:\s*0[;"]/)
  })

  it('renders complete SK content server-side', async () => {
    const html = await render('sk')
    expect(textOf(html)).toContain(esc(sk.hero.headline))
    expect(html).toContain(esc(sk.work.cmms.title))
    expect(html).toContain(esc(sk.contact.line))
    expect(html).not.toMatch(/opacity:\s*0[;"]/)
  })
})
