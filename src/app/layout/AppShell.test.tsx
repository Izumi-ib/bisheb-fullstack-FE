import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '../../test/renderWithProviders'
import { AppShell } from './AppShell'

describe('AppShell', () => {
  it('renders the sidebar nav and the page content together', async () => {
    await renderWithProviders(
      <AppShell>
        <div>Page content</div>
      </AppShell>,
    )
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    expect(screen.getByText('Page content')).toBeInTheDocument()
  })

  it('renders the content area as a main landmark', async () => {
    await renderWithProviders(
      <AppShell>
        <div>Page content</div>
      </AppShell>,
    )
    expect(screen.getByRole('main')).toBeInTheDocument()
  })
})
