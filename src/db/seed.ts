import type { Table } from 'dexie'
import { DEFAULT_HABITS } from '@/constants/habits'
import { PHASES } from '@/constants/phases'
import { DAILY_TASK_TARGET, WEEKS } from '@/constants/weeks'
import type { DateKey, Task } from '@/types/entities'
import { phaseNumberOf } from '@/utils/program'
import { db } from './database'

// Fixed UUIDs make seeding repeatable and let a later release find the same row again.
const seedId = (group: number, index: number) =>
  `00000000-0000-4000-8000-${group}${String(index).padStart(11, '0')}`

export const PROFILE_ID = seedId(0, 1)
export const SETTINGS_ID = seedId(0, 2)
const phaseId = (number: number) => seedId(1, number)
const weekId = (number: number) => seedId(2, number)

async function addMissing<T extends { id: string }>(table: Table<T, string>, rows: T[]) {
  const existing = new Set(await table.toCollection().primaryKeys())
  await table.bulkAdd(rows.filter(({ id }) => !existing.has(id)))
}

/** Call inside a transaction that covers phases, weeks, tasks, and habits. */
export async function seedProgram(habitsActiveFrom: DateKey, now: string) {
  const stamps = { createdAt: now, updatedAt: now }

  await addMissing(
    db.phases,
    PHASES.map((phase) => ({ id: phaseId(phase.number), ...phase, ...stamps })),
  )
  await addMissing(
    db.weeks,
    WEEKS.map(({ dailyTasks: _daily, weeklyTasks: _weekly, ...content }) => ({
      id: weekId(content.number),
      phaseId: phaseId(phaseNumberOf(content.number)),
      ...content,
      reflection: '',
      completedAt: null,
      ...stamps,
    })),
  )
  await addMissing(
    db.tasks,
    WEEKS.flatMap(({ number, dailyTasks, weeklyTasks }) =>
      [
        ...dailyTasks.map((title) => ({ title, cadence: 'daily' as const, target: DAILY_TASK_TARGET })),
        ...weeklyTasks.map((title) => ({ title, cadence: 'weekly' as const, target: 1 })),
      ].map(
        (task, order): Task => ({
          id: seedId(3, number * 100 + order),
          weekId: weekId(number),
          order,
          ...task,
          completedDates: [],
          ...stamps,
        }),
      ),
    ),
  )
  await addMissing(
    db.habits,
    DEFAULT_HABITS.map((habit, order) => ({
      id: seedId(4, order + 1),
      ...habit,
      order,
      activePeriods: [{ from: habitsActiveFrom, to: null }],
      ...stamps,
    })),
  )
}
