import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppError } from '@/utils/errors'
import { attempt, notify, useUiStore } from './uiStore'

const messages = () => useUiStore.getState().toasts.map(({ message, tone }) => ({ message, tone }))

beforeEach(() => useUiStore.setState({ toasts: [] }))

describe('attempt', () => {
  it('announces success', async () => {
    expect(await attempt(Promise.resolve(), 'Tersimpan')).toBe(true)
    expect(messages()).toEqual([{ message: 'Tersimpan', tone: 'info' }])
  })

  it('shows why a write failed instead of swallowing it', async () => {
    expect(await attempt(Promise.reject(new AppError('Tanggal itu belum tiba.')))).toBe(false)
    expect(messages()).toEqual([{ message: 'Tanggal itu belum tiba.', tone: 'error' }])
  })

  it('names a full disk', async () => {
    const quota = Object.assign(new Error('x'), { name: 'QuotaExceededError' })
    await attempt(Promise.reject(quota))
    expect(messages()[0]?.message).toContain('penyimpanan penuh')
  })
})

describe('notify', () => {
  it('removes info toasts by itself but keeps errors until dismissed', () => {
    vi.useFakeTimers()
    notify('Tersimpan')
    notify('Gagal', 'error')
    vi.advanceTimersByTime(10_000)
    expect(messages()).toEqual([{ message: 'Gagal', tone: 'error' }])
    useUiStore.getState().dismiss(useUiStore.getState().toasts[0]!.id)
    expect(messages()).toEqual([])
    vi.useRealTimers()
  })
})
