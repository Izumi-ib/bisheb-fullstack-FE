import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '../../test/renderWithProviders'
import { Sidebar } from './Sidebar'

describe('Sidebar', () => {
  it('renders primary navigation as a labeled nav landmark', async () => {
    await renderWithProviders(<Sidebar />)
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
  })

  it('marks the current route in the nav with aria-current=page', async () => {
    await renderWithProviders(<Sidebar />, { initialPath: '/today' })
    expect(screen.getByRole('link', { name: /Today/ })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: /Week/ })).not.toHaveAttribute('aria-current')
  })

  it('renders the Projects section with a labeled list', async () => {
    await renderWithProviders(<Sidebar />)
    expect(screen.getByRole('list', { name: 'Projects' })).toBeInTheDocument()
  })
})
