import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import i18n from '@/lib/i18n'
import { LanguageToggle } from './LanguageToggle'

describe('LanguageToggle', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
  })

  it('renders both languages as real links to their prerendered URLs', () => {
    render(<LanguageToggle />)
    expect(screen.getByRole('link', { name: 'EN' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'SK' })).toHaveAttribute('href', '/sk/')
  })

  it('marks the active language with aria-current', async () => {
    render(<LanguageToggle />)
    expect(screen.getByRole('link', { name: 'EN' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'SK' })).not.toHaveAttribute('aria-current')

    await i18n.changeLanguage('sk')
    expect(screen.getByRole('link', { name: 'SK' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'EN' })).not.toHaveAttribute('aria-current')
  })
})
