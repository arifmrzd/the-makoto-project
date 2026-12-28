import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useUiStore } from '@/stores/uiStore'
import { useAutosave } from './useAutosave'

beforeEach(() => void vi.useFakeTimers())
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

function setup(save = vi.fn((_: string) => Promise.resolve())) {
  const hook = renderHook(({ value }) => useAutosave(value, save, 500), { initialProps: { value: 'awal' } })
  return { save, ...hook }
}

const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

describe('useAutosave', () => {
  it('stays idle until something changes', async () => {
    const { save, result } = setup()
    await wait(1000)
    expect(save).not.toHaveBeenCalled()
    expect(result.current.status).toBe('idle')
  })

  it('saves only the last value once typing pauses', async () => {
    const { save, result, rerender } = setup()
    rerender({ value: 'a' })
    await wait(300)
    rerender({ value: 'ab' })
    expect(result.current.status).toBe('saving')
    await wait(499)
    expect(save).not.toHaveBeenCalled()
    await wait(1)
    expect(save.mock.calls).toEqual([['ab', false]])
    expect(result.current.status).toBe('saved')
  })

  it('saves pending text when the editor closes', () => {
    const { save, rerender, unmount } = setup()
    rerender({ value: 'belum tersimpan' })
    unmount()
    expect(save.mock.calls).toEqual([['belum tersimpan', false]])
  })

  it('says so when the text could not be saved after the editor closed', async () => {
    const { rerender, unmount } = setup(vi.fn((_: string) => Promise.reject(new Error('penuh'))))
    rerender({ value: 'tidak tersimpan' })
    unmount()
    await wait(0)
    expect(useUiStore.getState().toasts).toMatchObject([{ tone: 'error' }])
  })

  it('saves pending text when the tab is hidden or closed', async () => {
    const { save, rerender } = setup()
    rerender({ value: 'pindah aplikasi' })
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden')
    document.dispatchEvent(new Event('visibilitychange'))
    await wait(0)
    expect(save.mock.calls).toEqual([['pindah aplikasi', false]])
    await wait(1000)
    expect(save).toHaveBeenCalledTimes(1)
  })

  it.each(['beforeunload', 'pagehide'])('saves on %s and says that the page is closing', (event) => {
    const { save, rerender } = setup()
    rerender({ value: 'muat ulang' })
    window.dispatchEvent(new Event(event))
    expect(save.mock.calls).toEqual([['muat ulang', true]])
  })

  it('repeats a save that is still running when the page closes', async () => {
    const { save, rerender } = setup(vi.fn((_: string) => new Promise<void>(() => undefined)))
    rerender({ value: 'setengah jalan' })
    await wait(500)
    window.dispatchEvent(new Event('beforeunload'))
    window.dispatchEvent(new Event('pagehide'))
    expect(save.mock.calls).toEqual([
      ['setengah jalan', false],
      ['setengah jalan', true],
    ])
  })

  it('reports a failure and tries again on flush', async () => {
    const save = vi.fn((_: string) => Promise.resolve()).mockRejectedValueOnce(new Error('penuh'))
    const { result, rerender } = setup(save)
    rerender({ value: 'penting' })
    await wait(500)
    expect(result.current.status).toBe('error')
    await act(async () => expect(await result.current.flush()).toBe(true))
    expect(save).toHaveBeenCalledTimes(2)
    expect(result.current.status).toBe('saved')
  })
})
