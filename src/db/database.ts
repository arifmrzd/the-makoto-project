import { Dexie, type Table } from 'dexie'
import type {
  AppSettings,
  Assessment,
  DailyNote,
  Habit,
  HabitLog,
  Journal,
  Phase,
  Task,
  UserProfile,
  Week,
} from '@/types/entities'
import { applyMigrations } from './schema'

export type MakotoDatabase = Dexie & {
  userProfile: Table<UserProfile, string>
  phases: Table<Phase, string>
  weeks: Table<Week, string>
  tasks: Table<Task, string>
  habits: Table<Habit, string>
  habitLogs: Table<HabitLog, string>
  journals: Table<Journal, string>
  assessments: Table<Assessment, string>
  dailyNotes: Table<DailyNote, string>
  appSettings: Table<AppSettings, string>
}

export const db = new Dexie('makoto_project_db') as MakotoDatabase
applyMigrations(db)

interface TypedRow {
  id: string
  updatedAt: string
}

const COPY_PREFIX = 'makoto-unsaved/'

/**
 * Writes one row while the page may be closing. The browser cancels every IndexedDB write that is still
 * running when a page goes away, so a copy stays in localStorage, which is written at once, until then.
 */
export async function putSafely<T extends TypedRow>(table: Table<T, string>, row: T) {
  const key = `${COPY_PREFIX}${table.name}/${row.id}`
  const copy = JSON.stringify(row)
  try {
    localStorage.setItem(key, copy)
  } catch {
    // No room for a copy. The write itself still goes on.
  }
  // A transaction of its own, so it queues behind a save that started earlier.
  await db.transaction('rw', table, () => table.put(row))
  if (localStorage.getItem(key) === copy) localStorage.removeItem(key)
}

const copyKeys = () => Object.keys(localStorage).filter((key) => key.startsWith(COPY_PREFIX))

export const dropCopies = () => copyKeys().forEach((key) => localStorage.removeItem(key))

async function restoreCopy(database: Dexie, key: string) {
  const table = database.table<TypedRow, string>(key.split('/')[1]!)
  const row = JSON.parse(localStorage.getItem(key)!) as TypedRow
  await database.transaction('rw', table, async () => {
    const stored = await table.get(row.id)
    if (!stored || stored.updatedAt <= row.updatedAt) await table.put(row)
  })
  localStorage.removeItem(key)
}

// A copy that cannot be restored must not keep the app from opening.
db.on('ready', (database) => Promise.allSettled(copyKeys().map((key) => restoreCopy(database, key))), true)
