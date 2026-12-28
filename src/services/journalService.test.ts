import { describe, expect, it } from 'vitest'
import { freshDatabase } from '@/test/db'
import { deleteJournal, getJournal, type JournalDraft, listJournals, saveJournal, saveOrDiscard } from './journalService'

freshDatabase()

const draft = (overrides: Partial<JournalDraft> = {}): JournalDraft => ({
  date: '2027-01-05',
  template: 'free',
  title: '',
  content: 'Isi',
  answers: {},
  mood: null,
  tags: [],
  createdAt: '2027-01-05T12:00:00.000Z',
  ...overrides,
})

describe('journal storage', () => {
  it('creates, reads, updates, and deletes an entry', async () => {
    const id = crypto.randomUUID()
    await saveJournal(id, draft({ mood: 'calm', tags: ['kerja'] }))
    const created = (await getJournal(id))!
    expect(created).toMatchObject({ id, content: 'Isi', mood: 'calm', tags: ['kerja'] })

    await saveJournal(id, draft({ content: 'Isi baru' }))
    const updated = (await getJournal(id))!
    expect(updated).toMatchObject({ content: 'Isi baru', createdAt: created.createdAt })
    expect(updated.updatedAt).not.toBe(updated.createdAt)
    expect(await listJournals()).toHaveLength(1)

    await deleteJournal(id)
    expect(await getJournal(id)).toBeUndefined()
  })

  it('leaves nothing behind when a new entry is emptied again', async () => {
    const id = crypto.randomUUID()
    await saveOrDiscard(id, draft({ content: '' }))
    expect(await listJournals()).toEqual([])
    await saveOrDiscard(id, draft({ content: 'Sebentar' }))
    expect(await listJournals()).toHaveLength(1)
    await saveOrDiscard(id, draft({ content: ' ' }))
    expect(await listJournals()).toEqual([])
  })

  it('rejects an id that is not a UUID, which a hand-typed address could contain', async () => {
    await expect(saveJournal('abc', draft())).rejects.toThrow()
    expect(await listJournals()).toEqual([])
  })

  it('lists the newest date first, then the newest entry of the same date', async () => {
    const ids = [crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID()] as const
    await saveJournal(ids[0], draft({ date: '2027-01-05', createdAt: '2027-01-05T07:00:00.000Z' }))
    await saveJournal(ids[1], draft({ date: '2027-01-05', createdAt: '2027-01-05T21:00:00.000Z' }))
    await saveJournal(ids[2], draft({ date: '2027-01-06' }))
    expect((await listJournals()).map(({ id }) => id)).toEqual([ids[2], ids[1], ids[0]])
  })

  it('rejects a broken date and an unknown mood', async () => {
    const id = crypto.randomUUID()
    await expect(saveJournal(id, draft({ date: '2027-02-31' }))).rejects.toThrow('Tanggal tidak valid')
    await expect(saveJournal(id, draft({ mood: 'numb' as never }))).rejects.toThrow()
    expect(await listJournals()).toEqual([])
  })
})
