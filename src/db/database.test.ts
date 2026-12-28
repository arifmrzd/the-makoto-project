import { beforeEach, describe, expect, it, vi } from 'vitest'
import { freshDatabase } from '@/test/db'
import { makeJournal } from '@/test/factories'
import type { Journal } from '@/types/entities'
import { db, putSafely } from './database'

beforeEach(() => localStorage.clear())
freshDatabase()

/** A page that goes away takes its unfinished write with it. */
async function saveWhileClosing(row: Journal) {
  const write = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementationOnce(() => {
    throw new DOMException('Page closed', 'AbortError')
  })
  await expect(putSafely(db.journals, row)).rejects.toThrow()
  write.mockRestore()
}

async function restart() {
  db.close()
  await db.open()
}

describe('putSafely', () => {
  it('stores the row and leaves no copy of private text behind', async () => {
    const journal = makeJournal()
    await putSafely(db.journals, journal)
    expect(await db.journals.get(journal.id)).toEqual(journal)
    expect(localStorage).toHaveLength(0)
  })

  it('finishes a write at the next start when the page closed too early', async () => {
    const journal = makeJournal({ content: 'Belum sempat menunggu' })
    await saveWhileClosing(journal)
    expect(await db.journals.count()).toBe(0)
    await restart()
    expect(await db.journals.toArray()).toEqual([journal])
    expect(localStorage).toHaveLength(0)
  })

  it('never replaces a newer row with an older copy', async () => {
    const journal = makeJournal({ updatedAt: '2027-01-05T10:00:00.000Z' })
    await saveWhileClosing(journal)
    const newer = { ...journal, content: 'Ditulis di tab lain', updatedAt: '2027-01-05T10:00:01.000Z' }
    await db.journals.put(newer)
    await restart()
    expect(await db.journals.toArray()).toEqual([newer])
    expect(localStorage).toHaveLength(0)
  })

  it('opens with a damaged copy and still restores the others', async () => {
    localStorage.setItem('makoto-unsaved/journals/a', '{')
    localStorage.setItem('makoto-unsaved/unknown/b', '{}')
    const journal = makeJournal()
    await saveWhileClosing(journal)
    await restart()
    expect(await db.journals.toArray()).toEqual([journal])
  })
})
