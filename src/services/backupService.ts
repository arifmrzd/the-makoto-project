import { z } from 'zod'
import { db, dropCopies } from '@/db/database'
import { SCHEMA_VERSION } from '@/db/schema'
import {
  appSettingsSchema,
  assessmentSchema,
  dailyNoteSchema,
  habitLogSchema,
  habitSchema,
  journalSchema,
  phaseSchema,
  taskSchema,
  userProfileSchema,
  weekSchema,
} from '@/types/entities'
import { timestamp, toDateKey } from '@/utils/date'
import { downloadText } from '@/utils/download'
import { AppError } from '@/utils/errors'
import { updateSettings } from './settingsService'

const APP_ID = 'the-makoto-project'
const MAX_FILE_BYTES = 50 * 1024 * 1024

const dataSchema = z.object({
  userProfile: z.array(userProfileSchema).length(1),
  phases: z.array(phaseSchema).length(4),
  weeks: z.array(weekSchema).length(12),
  tasks: z.array(taskSchema),
  habits: z.array(habitSchema),
  habitLogs: z.array(habitLogSchema),
  journals: z.array(journalSchema),
  assessments: z.array(assessmentSchema),
  dailyNotes: z.array(dailyNoteSchema),
  appSettings: z.array(appSettingsSchema).length(1),
})

const backupSchema = z.object({
  app: z.literal(APP_ID),
  schemaVersion: z.int().min(1),
  exportedAt: z.iso.datetime(),
  data: dataSchema,
})

export type Backup = z.infer<typeof backupSchema>
type TableName = keyof Backup['data']

const TABLE_NAMES = Object.keys(dataSchema.shape) as TableName[]
const TABLE_LABELS: Record<TableName, string> = {
  userProfile: 'profil',
  phases: 'fase',
  weeks: 'minggu',
  tasks: 'tugas',
  habits: 'kebiasaan',
  habitLogs: 'catatan kebiasaan',
  journals: 'jurnal',
  assessments: 'asesmen',
  dailyNotes: 'catatan harian',
  appSettings: 'pengaturan',
}

export async function createBackup(): Promise<Backup> {
  const data = await db.transaction('r', db.tables, async () => {
    const tables = TABLE_NAMES.map(async (name) => [name, await db.table(name).toArray()])
    return Object.fromEntries(await Promise.all(tables)) as Backup['data']
  })
  return { app: APP_ID, schemaVersion: SCHEMA_VERSION, exportedAt: timestamp(), data }
}

/** Hands the browser a file with all data. Whether the user kept that file cannot be known. */
export async function downloadBackup() {
  const backup = await createBackup()
  const filename = `makoto-cadangan-${toDateKey(new Date())}.json`
  downloadText(filename, JSON.stringify(backup, null, 2), 'application/json')
  await updateSettings({ lastBackupAt: backup.exportedAt })
}

/** Replaces everything in one transaction, so a failure leaves the current data as it was. */
export async function restoreBackup({ data, exportedAt }: Backup) {
  await db.transaction('rw', db.tables, async () => {
    for (const name of TABLE_NAMES) {
      await db.table(name).clear()
      await db.table(name).bulkAdd(data[name])
    }
    await db.appSettings.toCollection().modify({ lastBackupAt: exportedAt })
  })
  dropCopies()
}

export async function eraseAllData() {
  await db.transaction('rw', db.tables, () => Promise.all(db.tables.map((table) => table.clear())))
}

export async function readBackup(file: Blob): Promise<Backup> {
  if (file.size > MAX_FILE_BYTES) throw new AppError('Berkas ini terlalu besar untuk sebuah cadangan.')
  const text = await file.text().catch(() => {
    throw new AppError('Berkas ini tidak bisa dibaca. Mungkin sudah dipindah atau dihapus.')
  })
  return parseBackup(text)
}

export function parseBackup(text: string): Backup {
  const file = parseJson(text)
  if (file?.app !== APP_ID) throw new AppError('Berkas ini bukan cadangan THE MAKOTO PROJECT.')
  if (Number(file.schemaVersion) > SCHEMA_VERSION) {
    throw new AppError('Cadangan ini dibuat oleh versi aplikasi yang lebih baru. Perbarui aplikasi, lalu coba lagi.')
  }
  const result = backupSchema.safeParse(file)
  if (!result.success) {
    const [, table, row] = result.error.issues[0]!.path
    throw damaged(table as TableName | undefined, row)
  }
  checkConsistency(result.data.data)
  return result.data
}

function parseJson(text: string): Record<string, unknown> | null {
  try {
    return JSON.parse(text) as Record<string, unknown> | null
  } catch {
    throw new AppError('Berkas ini bukan JSON yang sah, jadi tidak bisa dibaca.')
  }
}

function damaged(table?: TableName, row?: PropertyKey) {
  const part = table ? TABLE_LABELS[table] : 'keterangan berkas'
  const position = typeof row === 'number' ? `, baris ${row + 1}` : ''
  return new AppError(`Cadangan ini rusak di bagian ${part}${position}. Data di perangkat ini tidak berubah.`)
}

function checkConsistency(data: Backup['data']) {
  const requireUnique = (table: TableName, keys: (string | number)[]) => {
    if (new Set(keys).size < keys.length) throw damaged(table)
  }
  const requireKnown = (table: TableName, references: string[], parents: { id: string }[]) => {
    const ids = new Set(parents.map(({ id }) => id))
    if (references.some((id) => !ids.has(id))) throw damaged(table)
  }

  for (const name of TABLE_NAMES) requireUnique(name, data[name].map(({ id }) => id))
  requireUnique('phases', data.phases.map(({ number }) => number))
  requireUnique('weeks', data.weeks.map(({ number }) => number))
  requireUnique('habitLogs', data.habitLogs.map(({ habitId, date }) => `${habitId} ${date}`))
  requireUnique('dailyNotes', data.dailyNotes.map(({ date }) => date))
  requireKnown('weeks', data.weeks.map(({ phaseId }) => phaseId), data.phases)
  requireKnown('tasks', data.tasks.map(({ weekId }) => weekId), data.weeks)
  requireKnown('habitLogs', data.habitLogs.map(({ habitId }) => habitId), data.habits)
}

/** What the user recorded, for comparing a backup with the data on this device. */
export function countRecords(data: Backup['data']) {
  return {
    habits: data.habits.length,
    habitChecks: data.habitLogs.filter(({ completed }) => completed).length,
    taskChecks: data.tasks.reduce((sum, { completedDates }) => sum + completedDates.length, 0),
    journals: data.journals.length,
    assessments: data.assessments.length,
    dailyNotes: data.dailyNotes.length,
  }
}
export type RecordCounts = ReturnType<typeof countRecords>
