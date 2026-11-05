import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
  it('renders as a real button element with its label', () => {
    render(<Button>New task</Button>)
    expect(screen.getByRole('button', { name: 'New task' })).toBeInTheDocument()
  })

  it('calls onPress when activated via keyboard', async () => {
    const onPress = vi.fn()
    const user = userEvent.setup()
    render(<Button onPress={onPress}>New task</Button>)
    const button = screen.getByRole('button', { name: 'New task' })
    button.focus()
    await user.keyboard('{Enter}')
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('applies the touch-target minimum height via the touch-target class', () => {
    render(<Button>New task</Button>)
    expect(screen.getByRole('button', { name: 'New task' })).toHaveClass('h-touch-target')
  })

  it('renders the secondary variant with the ghost-hover background class', () => {
    render(<Button variant="secondary">Cancel</Button>)
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveClass('bg-bg-surface')
  })
})
