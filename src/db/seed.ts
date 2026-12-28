import type { Table } from 'dexie'
import { DEFAULT_HABITS, DEFAULT_HABITS_EN } from '@/constants/habits'
import { PHASES, PHASES_EN } from '@/constants/phases'
import { DAILY_TASK_TARGET, WEEKS } from '@/constants/weeks'
import { WEEKS_EN } from '@/constants/weeks.en'
import type { DateKey, Task } from '@/types/entities'
import { t } from '@/utils/language'
import { phaseNumberOf } from '@/utils/program'
import { db } from './database'

// Fixed UUIDs make seeding repeatable and let a later release find the same row again.
const seedId = (group: number, index: number) =>
  `00000000-0000-4000-8000-${group}${String(index).padStart(11, '0')}`

export const PROFILE_ID = seedId(0, 1)
export const SETTINGS_ID = seedId(0, 2)
const phaseId = (number: number) => seedId(1, number)
const weekId = (number: number) => seedId(2, number)
const taskId = (week: number, order: number) => seedId(3, week * 100 + order)
const habitId = (order: number) => seedId(4, order + 1)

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
          id: taskId(number, order),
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
      id: habitId(order),
      ...habit,
      order,
      activePeriods: [{ from: habitsActiveFrom, to: null }],
      ...stamps,
    })),
  )
}

type Texts = Record<string, string | string[]>

/** The built-in texts of every seeded row, by row id. */
const builtInTexts = (phases: typeof PHASES, weeks: typeof WEEKS, habits: typeof DEFAULT_HABITS) =>
  new Map<string, Texts>([
    ...phases.map(({ number, ...texts }): [string, Texts] => [phaseId(number), texts]),
    ...weeks.flatMap(({ number, dailyTasks, weeklyTasks, ...texts }): [string, Texts][] => [
      [weekId(number), texts],
      ...[...dailyTasks, ...weeklyTasks].map((title, order): [string, Texts] => [taskId(number, order), { title }]),
    ]),
    ...habits.map((texts, order): [string, Texts] => [habitId(order), texts]),
  ])

const indonesian = builtInTexts(PHASES, WEEKS, DEFAULT_HABITS)
const english = builtInTexts(PHASES_EN, WEEKS_EN, DEFAULT_HABITS_EN)

/** Shows a row's built-in texts in the chosen language. Anything the user changed stays as it is. */
export function localize<T extends { id: string }>(row: T): T {
  const id = indonesian.get(row.id)
  const en = english.get(row.id)
  if (!id || !en) return row
  const unchanged = Object.entries(t(id, en)).filter(([field]) => {
    const current = String(row[field as keyof T])
    return current === String(id[field]) || current === String(en[field])
  })
  return { ...row, ...Object.fromEntries(unchanged) }
}
