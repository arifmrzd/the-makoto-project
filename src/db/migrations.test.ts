import { Dexie } from 'dexie'
import { afterEach, describe, expect, it } from 'vitest'
import { makeHabit, makeJournal, makeLog } from '@/test/factories'
import { db } from './database'
import { applyMigrations, MIGRATIONS, type Migration } from './schema'

const NAME = 'migration_test'

async function openWith(migrations: Migration[]) {
  const database = new Dexie(NAME)
  applyMigrations(database, migrations)
  await database.open()
  return database
}

afterEach(() => Dexie.delete(NAME))

describe('schema', () => {
  it('creates the ten required tables', async () => {
    await db.open()
    expect(db.name).toBe('makoto_project_db')
    expect(db.tables.map(({ name }) => name).sort()).toEqual([
      'appSettings',
      'assessments',
      'dailyNotes',
      'habitLogs',
      'habits',
      'journals',
      'phases',
      'tasks',
      'userProfile',
      'weeks',
    ])
  })

  it('lets the database itself reject a second log for the same habit and date', async () => {
    const database = await openWith(MIGRATIONS)
    const habit = makeHabit()
    await database.table('habitLogs').add(makeLog(habit, '2027-01-02'))
    await expect(database.table('habitLogs').add(makeLog(habit, '2027-01-02'))).rejects.toMatchObject({
      name: 'ConstraintError',
    })
    await database.table('habitLogs').add(makeLog(habit, '2027-01-03'))
    expect(await database.table('habitLogs').count()).toBe(2)
    database.close()
  })
})

describe('migrations', () => {
  const next: Migration = {
    version: MIGRATIONS.at(-1)!.version + 1,
    stores: { journals: 'id, date, template, mood' },
    upgrade: (tx) =>
      tx
        .table('journals')
        .toCollection()
        .modify((row: { mood: string | null }) => {
          row.mood ??= 'neutral'
        }),
  }

  it('numbers versions in increasing order', () => {
    const versions = MIGRATIONS.map(({ version }) => version)
    expect(versions).toEqual([...new Set(versions)].sort((a, b) => a - b))
  })

  it('keeps existing rows and applies the upgrade when a new version ships', async () => {
    const before = await openWith(MIGRATIONS)
    const journal = makeJournal({ content: 'Tetap ada' })
    const habit = makeHabit()
    await before.table('journals').add(journal)
    await before.table('habits').add(habit)
    before.close()

    const after = await openWith([...MIGRATIONS, next])
    expect(await after.table('journals').where('mood').equals('neutral').toArray()).toEqual([
      { ...journal, mood: 'neutral' },
    ])
    expect(await after.table('habits').toArray()).toEqual([habit])
    after.close()
  })

  it('leaves the old data untouched when an upgrade fails', async () => {
    const before = await openWith(MIGRATIONS)
    const journal = makeJournal({ content: 'Tetap ada' })
    await before.table('journals').add(journal)
    before.close()

    const broken: Migration = {
      ...next,
      upgrade: async (tx) => {
        await tx.table('journals').clear()
        throw new Error('gagal di tengah jalan')
      },
    }
    await expect(openWith([...MIGRATIONS, broken])).rejects.toThrow()

    const restored = await openWith(MIGRATIONS)
    expect(await restored.table('journals').toArray()).toEqual([journal])
    restored.close()
  })
})
