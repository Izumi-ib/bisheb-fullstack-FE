import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SegmentedControl } from './SegmentedControl'

const options = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
]

describe('SegmentedControl', () => {
  it('exposes a group with an accessible name', () => {
    render(<SegmentedControl label="View" options={options} value="week" onChange={vi.fn()} />)
    expect(screen.getByRole('group', { name: 'View' })).toBeInTheDocument()
  })

  it('marks the active option with aria-pressed', () => {
    render(<SegmentedControl label="View" options={options} value="week" onChange={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Week' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Day' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('calls onChange with the clicked option value', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(<SegmentedControl label="View" options={options} value="week" onChange={onChange} />)
    await user.click(screen.getByRole('button', { name: 'Day' }))
    expect(onChange).toHaveBeenCalledWith('day')
  })
})
