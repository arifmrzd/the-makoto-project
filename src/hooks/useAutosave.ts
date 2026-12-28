import { useCallback, useEffect, useRef, useState } from 'react'
import { notify } from '@/stores/uiStore'
import { t } from '@/utils/language'

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

/**
 * Saves `value` after a pause in changes, and immediately when the editor unmounts or the tab
 * is hidden. Values are compared by reference, so pass state rather than a fresh object.
 *
 * When `closing` is true, `save` must use `putSafely` without reading first: a reply from the
 * database may never reach a page that is being closed.
 */
export function useAutosave<T>(value: T, save: (value: T, closing: boolean) => Promise<unknown>, delay = 600) {
  const [result, setResult] = useState<{ value: T; status: SaveStatus }>({ value, status: 'idle' })
  const latest = useRef({ value, save, started: value, safe: value })

  useEffect(() => {
    latest.current.value = value
    latest.current.save = save
  })

  const flush = useCallback(async (closing = false): Promise<boolean> => {
    const { value: pending, save: write, started, safe } = latest.current
    // A closing page may cut off a save that is still running, so there only a finished one counts.
    if (pending === (closing ? safe : started)) return true
    latest.current.started = pending
    if (closing) latest.current.safe = pending
    try {
      await write(pending, closing)
      latest.current.safe = pending
      setResult({ value: pending, status: 'saved' })
      return true
    } catch {
      Object.assign(latest.current, { started, safe })
      setResult({ value: pending, status: 'error' })
      return false
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => void flush(), delay)
    return () => clearTimeout(timer)
  }, [value, delay, flush])

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') void flush()
    }
    const onLeave = () => void flush(true)
    document.addEventListener('visibilitychange', onHide)
    // `beforeunload` leaves a little more time than `pagehide`, but iOS does not send it.
    window.addEventListener('beforeunload', onLeave)
    window.addEventListener('pagehide', onLeave)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('beforeunload', onLeave)
      window.removeEventListener('pagehide', onLeave)
      void flush().then((saved) => {
        if (saved) return
        notify(
          t('Perubahan terakhir gagal disimpan. Coba tulis lagi.', 'Your last change was not saved. Try writing it again.'),
          'error',
        )
      })
    }
  }, [flush])

  const status: SaveStatus = value === result.value ? result.status : 'saving'
  return { status, flush }
}
