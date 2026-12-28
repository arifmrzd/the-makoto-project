import type { Dexie, Transaction } from 'dexie'

export interface Migration {
  version: number
  /** Only tables that change need to be listed after version 1. */
  stores: Record<string, string | null>
  upgrade?: (tx: Transaction) => PromiseLike<unknown> | void
}

/** Released versions are frozen. Append the next number and add a test for it. */
export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    stores: {
      userProfile: 'id',
      phases: 'id, &number',
      weeks: 'id, &number, phaseId',
      tasks: 'id, weekId',
      habits: 'id, order',
      habitLogs: 'id, &[habitId+date], date',
      journals: 'id, date, template',
      assessments: 'id, date',
      dailyNotes: 'id, &date',
      appSettings: 'id',
    },
  },
]

export const SCHEMA_VERSION = MIGRATIONS.at(-1)!.version

export function applyMigrations(database: Dexie, migrations = MIGRATIONS) {
  for (const { version, stores, upgrade } of migrations) {
    const step = database.version(version).stores(stores)
    if (upgrade) step.upgrade(upgrade)
  }
}
