import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CheckItem } from './CheckItem'

afterEach(cleanup)

const box = () => screen.getByRole<HTMLInputElement>('checkbox', { name: 'Refleksi' })

describe('CheckItem', () => {
  it('shows the new state before saving has finished', async () => {
    const onChange = vi.fn(() => new Promise<boolean>(() => {}))
    render(<CheckItem label="Refleksi" checked={false} onChange={onChange} />)
    await userEvent.click(box())
    expect(onChange).toHaveBeenCalledWith(true)
    expect(box().checked).toBe(true)
  })

  it('returns to the stored state when saving fails', async () => {
    render(<CheckItem label="Refleksi" checked={false} onChange={() => Promise.resolve(false)} />)
    await userEvent.click(box())
    await waitFor(() => expect(box().checked).toBe(false))
  })

  it('follows the stored state when it changes elsewhere', () => {
    const { rerender } = render(<CheckItem label="Refleksi" checked={false} onChange={vi.fn()} />)
    rerender(<CheckItem label="Refleksi" checked onChange={vi.fn()} />)
    expect(box().checked).toBe(true)
  })
})
