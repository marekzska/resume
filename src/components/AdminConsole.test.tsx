import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import i18n from '@/lib/i18n'
import AdminConsole from './AdminConsole'

describe('AdminConsole', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
  })

  it('renders the fictional dataset with the first row selected for editing', () => {
    render(<AdminConsole />)
    expect(screen.getByText('Alena Krupová')).toBeInTheDocument()
    expect(screen.getByLabelText(/Full name/)).toHaveValue('Alena Krupová')
  })

  it('filters rows by name or region', async () => {
    const user = userEvent.setup()
    render(<AdminConsole />)
    await user.type(screen.getByRole('searchbox'), 'moravia')
    expect(screen.getByText('Ivana Šimková')).toBeInTheDocument()
    expect(screen.queryByText('Tomáš Hruška')).not.toBeInTheDocument()
  })

  it('surfaces Zod validation errors through the form', async () => {
    const user = userEvent.setup()
    render(<AdminConsole />)
    const email = screen.getByLabelText(/Email/)
    await user.clear(email)
    await user.type(email, 'not-an-email')
    await user.click(screen.getByRole('button', { name: i18n.t('proof.edit.save') }))
    expect(await screen.findByRole('alert')).toHaveTextContent(i18n.t('proof.errors.email'))
  })

  it('applies field-level permissions per role', async () => {
    const user = userEvent.setup()
    render(<AdminConsole />)
    const roleSelect = screen.getByRole('combobox', { name: /Acting as/i })

    // Operations: identity locked, quota editable.
    await user.selectOptions(roleSelect, 'ops')
    expect(screen.getByLabelText(/Full name/)).toBeDisabled()
    expect(screen.getByLabelText(/Monthly quota/)).toBeEnabled()

    // Read-only: everything locked including save.
    await user.selectOptions(roleSelect, 'viewer')
    expect(screen.getByLabelText(/Monthly quota/)).toBeDisabled()
    expect(screen.getByRole('button', { name: i18n.t('proof.edit.save') })).toBeDisabled()
  })

  it('saves an edit back into the table for permitted roles', async () => {
    const user = userEvent.setup()
    render(<AdminConsole />)
    const quota = screen.getByLabelText(/Monthly quota/)
    await user.clear(quota)
    await user.type(quota, '333')
    await user.click(screen.getByRole('button', { name: i18n.t('proof.edit.save') }))
    expect(await screen.findByText(i18n.t('proof.edit.saved'))).toBeInTheDocument()
    expect(screen.getByText('333')).toBeInTheDocument()
  })
})
