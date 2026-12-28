import type { z } from 'zod'
import { db, putSafely } from '@/db/database'
import { type DailyNote, type DateKey, dailyNoteSchema } from '@/types/entities'
import { timestamp } from '@/utils/date'

const dailyNotePatchSchema = dailyNoteSchema.pick({ focus: true, note: true }).partial()

// One possible id per date, so two saves at the same time meet in one row instead of clashing.
const noteId = (date: DateKey) => `${date.replaceAll('-', '')}-0000-4000-8000-000000000000`

export const getDailyNote = (date: DateKey) => db.dailyNotes.where({ date }).first()

/** For a closing page, pass the row on screen as `current` (null if there is none). */
export async function saveDailyNote(
  date: DateKey,
  patch: z.infer<typeof dailyNotePatchSchema>,
  current?: DailyNote | null,
) {
  dailyNoteSchema.shape.date.parse(date)
  const changes = dailyNotePatchSchema.parse(patch)
  const now = timestamp()
  const merge = (existing?: DailyNote | null): DailyNote => ({
    id: noteId(date),
    date,
    focus: '',
    note: '',
    createdAt: now,
    ...existing,
    ...changes,
    updatedAt: now,
  })
  if (current !== undefined) return putSafely(db.dailyNotes, merge(current))
  await db.transaction('rw', db.dailyNotes, async () => {
    await db.dailyNotes.put(merge(await getDailyNote(date)))
  })
}
