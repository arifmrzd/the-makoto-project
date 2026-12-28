import type { Assessment, DateKey, Habit, HabitLog, Journal, Task } from '@/types/entities'
import { addDays, daysBetween } from './date'
import { completionRate, progressByDay } from './habitStats'
import { TOTAL_WEEKS } from './program'

interface Records {
  habits: Habit[]
  logs: HabitLog[]
  tasks: Task[]
  journals: Journal[]
  assessments: Assessment[]
}

export interface WeekSummary {
  from: DateKey
  to: DateKey
  /** Program week, or `null` before the start and after week 12. */
  number: number | null
  /** `null` when no habit was recorded, which is not the same as 0. */
  habitRate: number | null
  recordedDays: number
  tasks: number
  journals: number
  assessment: Assessment | null
}

/** One entry per program week up to the current one, oldest first. `limit: null` goes back to the first record. */
export function weeklySummaries(
  { habits, logs, tasks, journals, assessments }: Records,
  startDate: DateKey,
  today: DateKey,
  limit: number | null,
): WeekSummary[] {
  const taskDates = tasks.flatMap(({ completedDates }) => completedDates)
  const dates = [
    ...habits.flatMap(({ activePeriods }) => activePeriods.map(({ from }) => from)),
    ...[...logs, ...journals, ...assessments].map(({ date }) => date),
    ...taskDates,
    today,
  ]
  const weekIndex = (date: DateKey) => Math.floor(daysBetween(startDate, date) / 7)
  const last = weekIndex(today)
  const oldest = weekIndex(dates.reduce((a, b) => (b < a ? b : a)))
  const first = limit === null ? oldest : Math.max(oldest, last - limit + 1)

  const days = progressByDay(habits, logs, addDays(startDate, first * 7), addDays(startDate, last * 7 + 6))
  return Array.from({ length: last - first + 1 }, (_, offset) => {
    const index = first + offset
    const from = addDays(startDate, index * 7)
    const to = addDays(from, 6)
    const isInWeek = (date: DateKey) => from <= date && date <= to
    const week = days.slice(offset * 7, offset * 7 + 7)
    return {
      from,
      to,
      number: index >= 0 && index < TOTAL_WEEKS ? index + 1 : null,
      habitRate: completionRate(week, today),
      recordedDays: week.filter(({ recorded }) => recorded).length,
      tasks: taskDates.filter(isInWeek).length,
      journals: journals.filter(({ date }) => isInWeek(date)).length,
      assessment: assessments.findLast(({ date }) => isInWeek(date)) ?? null,
    }
  })
}
