import { cleanup, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { saveDailyNote } from '@/services/dailyNoteService'
import { freshDatabase, onboard, TODAY } from '@/test/db'
import { useDailyNote } from './useData'

freshDatabase()
beforeEach(() => onboard())
afterEach(cleanup)

it('never shows the note of the previous date while the next one loads', async () => {
  await saveDailyNote(TODAY, { focus: 'Satu percakapan tenang' })
  const { result, rerender } = renderHook(({ date }) => useDailyNote(date), { initialProps: { date: TODAY } })
  await waitFor(() => expect(result.current?.focus).toBe('Satu percakapan tenang'))

  rerender({ date: '2027-01-07' })
  expect(result.current).toBeUndefined()
  await waitFor(() => expect(result.current).toBeNull())
})
