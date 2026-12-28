import type { Task, Week } from '@/types/entities'
import { percentOf } from './percent'

export function stepsDone(task: Task): number {
  return Math.min(task.completedDates.length, task.target)
}

export function weekProgress(tasks: Task[]): { done: number; target: number; percent: number } {
  const done = tasks.reduce((sum, task) => sum + stepsDone(task), 0)
  const target = tasks.reduce((sum, task) => sum + task.target, 0)
  return { done, target, percent: percentOf(done, target) }
}

export function journeyProgress(weeks: Week[]): { completed: number; total: number; percent: number } {
  const completed = weeks.filter(({ completedAt }) => completedAt !== null).length
  return { completed, total: weeks.length, percent: percentOf(completed, weeks.length) }
}

/** The recommended week: the earliest one the user has not closed yet. */
export function nextWeek(weeks: Week[]): Week | undefined {
  return weeks
    .filter(({ completedAt }) => completedAt === null)
    .sort((a, b) => a.number - b.number)
    .at(0)
}
