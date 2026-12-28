import { db, putSafely } from '@/db/database'
import { type DateKey, taskSchema, type Week } from '@/types/entities'
import { timestamp } from '@/utils/date'
import { AppError } from '@/utils/errors'

export const listPhases = () => db.phases.orderBy('number').toArray()
export const listWeeks = () => db.weeks.orderBy('number').toArray()
export const listTasks = () => db.tasks.toArray()

export async function getWeekDetail(number: number) {
  // Not a key lookup: the number comes from the address bar and may be NaN, which IndexedDB rejects.
  const week = (await listWeeks()).find((candidate) => candidate.number === number)
  if (!week) return null
  const [phase, tasks] = await Promise.all([
    db.phases.get(week.phaseId),
    db.tasks.where({ weekId: week.id }).sortBy('order'),
  ])
  return { week, phase, tasks }
}

export async function setTaskDone(taskId: string, date: DateKey, done: boolean) {
  taskSchema.shape.completedDates.parse([date])
  await db.tasks
    .where({ id: taskId })
    .modify((task) => {
      if (task.cadence === 'weekly') {
        if (!done) task.completedDates = []
        else if (task.completedDates.length === 0) task.completedDates = [date]
      } else {
        const others = task.completedDates.filter((day) => day !== date)
        task.completedDates = done ? [...others, date].sort() : others
      }
      task.updatedAt = timestamp()
    })
}

export async function setWeekCompleted(weekId: string, completed: boolean) {
  const now = timestamp()
  await db.weeks.update(weekId, { completedAt: completed ? now : null, updatedAt: now })
}

/** For a closing page, pass the row on screen as `current`. */
export async function saveWeekReflection(weekId: string, reflection: string, current?: Week) {
  const change = { reflection, updatedAt: timestamp() }
  if (current) return putSafely(db.weeks, { ...current, ...change })
  await db.transaction('rw', db.weeks, async () => {
    const week = await db.weeks.get(weekId)
    if (!week) throw new AppError('Minggu tidak ditemukan.')
    await db.weeks.put({ ...week, ...change })
  })
}
