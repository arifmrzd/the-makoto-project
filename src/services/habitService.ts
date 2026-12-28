import type { z } from 'zod'
import { db } from '@/db/database'
import { localize } from '@/db/seed'
import { type DateKey, type Habit, habitLogSchema, habitSchema } from '@/types/entities'
import { addDays, timestamp, toDateKey } from '@/utils/date'
import { AppError } from '@/utils/errors'
import { newId } from '@/utils/id'
import { t } from '@/utils/language'

const HABIT_NOT_FOUND = t('Kebiasaan tidak ditemukan.', 'This habit was not found.')

export const habitInputSchema = habitSchema.pick({ name: true, description: true })
export type HabitInput = z.infer<typeof habitInputSchema>

export const listHabits = async () => (await db.habits.orderBy('order').toArray()).map(localize)
export const listHabitLogs = () => db.habitLogs.toArray()

async function requireHabit(id: string): Promise<Habit> {
  const habit = await db.habits.get(id)
  if (!habit) throw new AppError(HABIT_NOT_FOUND)
  return habit
}

export async function createHabit(input: HabitInput, today: DateKey): Promise<Habit> {
  const fields = habitInputSchema.parse(input)
  return db.transaction('rw', db.habits, async () => {
    const last = await db.habits.orderBy('order').last()
    const now = timestamp()
    const habit: Habit = {
      id: newId(),
      ...fields,
      order: last ? last.order + 1 : 0,
      activePeriods: [{ from: today, to: null }],
      createdAt: now,
      updatedAt: now,
    }
    await db.habits.add(habit)
    return habit
  })
}

export async function updateHabit(id: string, input: HabitInput) {
  const fields = habitInputSchema.parse(input)
  const updated = await db.habits.update(id, { ...fields, updatedAt: timestamp() })
  if (!updated) throw new AppError(HABIT_NOT_FOUND)
}

/** Ends the active period. Past days keep the habit, and so does today if it was already done. */
export async function archiveHabit(id: string, today: DateKey) {
  await db.transaction('rw', db.habits, db.habitLogs, async () => {
    const { activePeriods } = await requireHabit(id)
    const open = activePeriods.at(-1)
    if (open?.to !== null) return
    const todayLog = await db.habitLogs.where({ habitId: id, date: today }).first()
    const to = todayLog?.completed ? today : addDays(today, -1)
    const closed = activePeriods.slice(0, -1)
    if (open.from <= to) closed.push({ from: open.from, to })
    await db.habits.update(id, { activePeriods: closed, updatedAt: timestamp() })
  })
}

export async function restoreHabit(id: string, today: DateKey) {
  await db.transaction('rw', db.habits, async () => {
    const { activePeriods } = await requireHabit(id)
    const last = activePeriods.at(-1)
    if (last?.to === null) return
    const continues = last !== undefined && last.to >= addDays(today, -1)
    const next = continues
      ? [...activePeriods.slice(0, -1), { from: last.from, to: null }]
      : [...activePeriods, { from: today, to: null }]
    await db.habits.update(id, { activePeriods: next, updatedAt: timestamp() })
  })
}

export async function setHabitCompletion(habitId: string, date: DateKey, completed: boolean) {
  habitLogSchema.shape.date.parse(date)
  if (date > toDateKey(new Date())) throw new AppError(t('Tanggal itu belum tiba.', 'That day has not come yet.'))
  await db.transaction('rw', db.habits, db.habitLogs, async () => {
    await requireHabit(habitId)
    const now = timestamp()
    const existing = await db.habitLogs.where({ habitId, date }).first()
    if (existing) await db.habitLogs.update(existing.id, { completed, updatedAt: now })
    else
      await db.habitLogs.add({
        id: newId(),
        habitId,
        date,
        completed,
        createdAt: now,
        updatedAt: now,
      })
  })
}
