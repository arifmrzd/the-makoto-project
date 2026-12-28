import { db, putSafely } from '@/db/database'
import { type Journal, journalSchema } from '@/types/entities'
import { timestamp } from '@/utils/date'
import { isBlank } from '@/utils/journal'

export type JournalDraft = Omit<Journal, 'id' | 'updatedAt'>

export async function listJournals() {
  const journals = await db.journals.toArray()
  return journals.sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
  )
}

export const getJournal = (id: string) => db.journals.get(id)

/** Creates or replaces the entry. Reads nothing first, so it can still finish while the tab closes. */
export async function saveJournal(id: string, draft: JournalDraft) {
  await putSafely(db.journals, journalSchema.parse({ ...draft, id, updatedAt: timestamp() }))
}

export const deleteJournal = (id: string) => db.journals.delete(id)

/** For an entry started in this session: emptying it again leaves nothing behind. */
export const saveOrDiscard = (id: string, draft: JournalDraft) =>
  isBlank(draft) ? deleteJournal(id) : saveJournal(id, draft)
