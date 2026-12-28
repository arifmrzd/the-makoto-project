import { beforeEach, describe, expect, it, vi } from 'vitest'
import { db } from '@/db/database'
import { freshDatabase, onboard, TODAY } from '@/test/db'
import { makeAssessment, makeJournal, makeLog } from '@/test/factories'
import {
  type Backup,
  countRecords,
  createBackup,
  eraseAllData,
  parseBackup,
  readBackup,
  restoreBackup,
} from './backupService'
import { saveDailyNote } from './dailyNoteService'
import { setTaskDone } from './journeyService'

freshDatabase()

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${TODAY}T20:00:00+07:00`) })
  await onboard()
  const [habit] = await db.habits.toArray()
  const [task] = await db.tasks.toArray()
  await db.habitLogs.bulkAdd([makeLog(habit!, '2027-01-04'), makeLog(habit!, '2027-01-05', false)])
  await db.journals.add(makeJournal({ content: 'Tenang.', answers: { 'Apa kabar?': 'Baik' }, tags: ['kerja'] }))
  await db.assessments.add(makeAssessment())
  await saveDailyNote('2027-01-05', { focus: 'Dengarkan dulu' })
  await setTaskDone(task!.id, '2027-01-05', true)
  return () => vi.useRealTimers()
})

/** The current data as a file would hold it, after `change` has damaged it. */
async function fileWith(change: (backup: Backup) => void) {
  const backup = structuredClone(await createBackup())
  change(backup)
  return JSON.stringify(backup)
}

describe('createBackup', () => {
  it('holds every row of all ten tables', async () => {
    const backup = await createBackup()
    expect(backup).toMatchObject({
      app: 'the-makoto-project',
      schemaVersion: 1,
      exportedAt: '2027-01-06T13:00:00.000Z',
    })
    expect(Object.keys(backup.data).sort()).toEqual(db.tables.map(({ name }) => name).sort())
    for (const table of db.tables) {
      expect(backup.data[table.name as keyof Backup['data']]).toEqual(await table.toArray())
    }
  })
})

describe('restoreBackup', () => {
  it('brings back exactly what was exported', async () => {
    const before = await createBackup()
    const file = JSON.stringify(before)
    await eraseAllData()
    await restoreBackup(parseBackup(file))

    const after = await createBackup()
    const { appSettings: settingsBefore, ...restBefore } = before.data
    const { appSettings: settingsAfter, ...restAfter } = after.data
    expect(restAfter).toEqual(restBefore)
    expect(settingsAfter).toEqual([{ ...settingsBefore[0], lastBackupAt: before.exportedAt }])
  })

  it('removes rows that are not in the backup', async () => {
    const backup = await createBackup()
    await db.journals.add(makeJournal({ content: 'Setelah cadangan' }))
    await restoreBackup(backup)
    expect((await db.journals.toArray()).map(({ content }) => content)).toEqual(['Tenang.'])
  })

  it('leaves the current data alone when it fails halfway', async () => {
    const broken = structuredClone(await createBackup())
    broken.data.habitLogs.push({ ...broken.data.habitLogs[0]!, id: crypto.randomUUID() })
    await db.journals.add(makeJournal({ content: 'Jangan hilang' }))
    const before = await createBackup()

    await expect(restoreBackup(broken)).rejects.toThrow()
    expect((await createBackup()).data).toEqual(before.data)
  })
})

describe('parseBackup', () => {
  it.each([
    ['text that is not JSON', 'halo', 'bukan JSON'],
    ['an empty file', '', 'bukan JSON'],
    ['a JSON value that is not an object', 'null', 'bukan cadangan'],
    ['a file from another app', '{"app":"lain","data":{}}', 'bukan cadangan'],
  ])('rejects %s', (_, text, message) => {
    expect(() => parseBackup(text)).toThrow(message)
  })

  it('rejects a backup from a newer version', async () => {
    const text = await fileWith((backup) => void (backup.schemaVersion = 2))
    expect(() => parseBackup(text)).toThrow('versi aplikasi yang lebih baru')
  })

  it.each<[string, string, (backup: Backup) => void]>([
    ['a missing table', 'jurnal', ({ data }) => void delete (data as Partial<Backup['data']>).journals],
    ['a broken date', 'jurnal, baris 1', ({ data }) => void (data.journals[0]!.date = '2027-02-30')],
    ['a score outside 1 to 5', 'asesmen, baris 1', ({ data }) => void (data.assessments[0]!.scores.empathy = 9)],
    ['a missing profile', 'profil', ({ data }) => void (data.userProfile = [])],
    ['two profiles', 'profil', ({ data }) => void data.userProfile.push(data.userProfile[0]!)],
    ['a missing week', 'minggu', ({ data }) => void data.weeks.pop()],
    ['the same id twice', 'jurnal', ({ data }) => void data.journals.push(data.journals[0]!)],
    ['the same week number twice', 'minggu', ({ data }) => void (data.weeks[1]!.number = 1)],
    [
      'two logs for one habit on one day',
      'catatan kebiasaan',
      ({ data }) => void data.habitLogs.push({ ...data.habitLogs[0]!, id: crypto.randomUUID() }),
    ],
    [
      'two notes on one day',
      'catatan harian',
      ({ data }) => void data.dailyNotes.push({ ...data.dailyNotes[0]!, id: crypto.randomUUID() }),
    ],
    ['a log without its habit', 'catatan kebiasaan', ({ data }) => void data.habits.shift()],
    ['a task without its week', 'tugas', ({ data }) => void (data.tasks[0]!.weekId = crypto.randomUUID())],
    ['a week without its phase', 'minggu', ({ data }) => void (data.weeks[0]!.phaseId = crypto.randomUUID())],
  ])('names the damaged part for %s', async (_, part, change) => {
    const text = await fileWith(change)
    expect(() => parseBackup(text)).toThrow(`Cadangan ini rusak di bagian ${part}`)
  })
})

describe('readBackup', () => {
  it('reads a file', async () => {
    const file = new Blob([await fileWith(() => {})])
    expect((await readBackup(file)).data.habits).toHaveLength(7)
  })

  it('refuses a file too large to be a backup without loading it', async () => {
    const video = { size: 2 ** 31, text: vi.fn() }
    await expect(readBackup(video as unknown as Blob)).rejects.toThrow('terlalu besar')
    expect(video.text).not.toHaveBeenCalled()
  })

  it('says so when the file was moved or deleted before it could be read', async () => {
    const gone = { size: 10, text: () => Promise.reject(new DOMException('gone', 'NotFoundError')) }
    await expect(readBackup(gone as unknown as Blob)).rejects.toThrow('Berkas ini tidak bisa dibaca')
  })
})

describe('countRecords', () => {
  it('counts what the user wrote, not the seeded content', async () => {
    expect(countRecords((await createBackup()).data)).toEqual({
      habits: 7,
      habitChecks: 1,
      taskChecks: 1,
      journals: 1,
      assessments: 1,
      dailyNotes: 1,
    })
  })
})

describe('eraseAllData', () => {
  it('empties every table', async () => {
    await eraseAllData()
    for (const table of db.tables) expect(await table.count(), table.name).toBe(0)
  })
})
