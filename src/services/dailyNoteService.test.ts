import { describe, expect, it } from 'vitest'
import { db } from '@/db/database'
import { freshDatabase } from '@/test/db'
import { getDailyNote, saveDailyNote } from './dailyNoteService'

freshDatabase()

describe('saveDailyNote', () => {
  it('keeps one row per date and merges partial changes', async () => {
    await Promise.all([
      saveDailyNote('2027-01-05', { focus: 'Dengarkan dulu' }),
      saveDailyNote('2027-01-05', { note: 'Rapat pagi' }),
    ])
    expect(await db.dailyNotes.count()).toBe(1)
    expect(await getDailyNote('2027-01-05')).toMatchObject({ focus: 'Dengarkan dulu', note: 'Rapat pagi' })
  })

  it('builds on the given row without reading, for a page that is closing', async () => {
    await saveDailyNote('2027-01-05', { focus: 'Dengarkan dulu' })
    const current = (await getDailyNote('2027-01-05'))!
    await saveDailyNote('2027-01-05', { note: 'Rapat pagi' }, { ...current, focus: 'Dari layar' })
    expect(await getDailyNote('2027-01-05')).toMatchObject({ id: current.id, focus: 'Dari layar', note: 'Rapat pagi' })
  })

  it('creates the row when the page closes on the first words of a day', async () => {
    await saveDailyNote('2027-01-05', { note: 'Rapat pagi' }, null)
    expect(await getDailyNote('2027-01-05')).toMatchObject({ focus: '', note: 'Rapat pagi' })
  })

  it('lands on the same row when the page closes while the first save is still running', async () => {
    await Promise.all([
      saveDailyNote('2027-01-05', { focus: 'Dengar' }),
      saveDailyNote('2027-01-05', { focus: 'Dengarkan dulu' }, null),
    ])
    expect(await db.dailyNotes.toArray()).toMatchObject([{ focus: 'Dengarkan dulu' }])
  })

  it('rejects a broken date', async () => {
    await expect(saveDailyNote('besok', { focus: 'x' })).rejects.toThrow('Tanggal tidak valid')
  })
})
