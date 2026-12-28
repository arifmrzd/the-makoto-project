import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { greetingFor, useToday } from './useClock'

beforeEach(() => void vi.useFakeTimers({ now: new Date('2027-01-05T23:59:30') }))
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('useToday', () => {
  it('moves to the next day when the app stays open past midnight', () => {
    const { result } = renderHook(() => useToday())
    expect(result.current).toBe('2027-01-05')
    act(() => void vi.advanceTimersByTime(60_000))
    expect(result.current).toBe('2027-01-06')
  })

  it('catches up as soon as a sleeping tab is shown again', () => {
    const { result } = renderHook(() => useToday())
    vi.setSystemTime(new Date('2027-01-08T07:00:00'))
    act(() => void document.dispatchEvent(new Event('visibilitychange')))
    expect(result.current).toBe('2027-01-08')
  })
})

describe('greetingFor', () => {
  it.each([
    [3, 'Selamat malam'],
    [4, 'Selamat pagi'],
    [10, 'Selamat pagi'],
    [11, 'Selamat siang'],
    [15, 'Selamat sore'],
    [18, 'Selamat malam'],
  ])('at %d says %s', (hour, greeting) => {
    expect(greetingFor(hour)).toBe(greeting)
  })
})
