import type { DateKey, Habit, HabitLog } from '@/types/entities'
import { dateRange } from './date'
import { percentOf } from './percent'

export interface DayProgress {
  date: DateKey
  completed: number
  /** Habits that were active on this date. */
  total: number
  /** False when nobody touched the checklist, which is missing data rather than zero. */
  recorded: boolean
}

export interface Streaks {
  current: number
  longest: number
}

export function isActiveOn(habit: Habit, date: DateKey): boolean {
  return habit.activePeriods.some(({ from, to }) => from <= date && (to === null || date <= to))
}

export function isArchived(habit: Habit): boolean {
  return habit.activePeriods.at(-1)?.to !== null
}

export function progressByDay(
  habits: Habit[],
  logs: HabitLog[],
  from: DateKey,
  to: DateKey,
): DayProgress[] {
  const logsByDate = new Map<DateKey, HabitLog[]>()
  for (const log of logs) {
    const sameDay = logsByDate.get(log.date)
    if (sameDay) sameDay.push(log)
    else logsByDate.set(log.date, [log])
  }
  return dateRange(from, to).map((date) => {
    const activeIds = new Set(habits.filter((habit) => isActiveOn(habit, date)).map(({ id }) => id))
    const dayLogs = (logsByDate.get(date) ?? []).filter(({ habitId }) => activeIds.has(habitId))
    return {
      date,
      completed: dayLogs.filter(({ completed }) => completed).length,
      total: activeIds.size,
      recorded: dayLogs.length > 0,
    }
  })
}

export function dayProgress(habits: Habit[], logs: HabitLog[], date: DateKey): DayProgress {
  return progressByDay(habits, logs, date, date)[0]!
}

/** `null` when no habit was active, so the day neither helps nor breaks a streak. */
export function isSuccessful(
  { completed, total }: Pick<DayProgress, 'completed' | 'total'>,
  threshold: number,
): boolean | null {
  return total === 0 ? null : completed * 100 >= threshold * total
}

/** How many of `total` habits make a day successful. */
export function requiredHabits(total: number, threshold: number): number {
  return Math.ceil((threshold * total) / 100)
}

/** Expects days in order, ending with today. An unfinished today never breaks the streak. */
export function streaks(days: (boolean | null)[]): Streaks {
  let longest = 0
  let run = 0
  for (const [index, day] of days.entries()) {
    if (day === null) continue
    if (day) run += 1
    else if (index < days.length - 1) run = 0
    longest = Math.max(longest, run)
  }
  return { current: run, longest }
}

function firstActiveDate(habits: Habit[]): DateKey | undefined {
  return habits
    .flatMap(({ activePeriods }) => activePeriods.map(({ from }) => from))
    .sort()
    .at(0)
}

export function overallStreaks(
  habits: Habit[],
  logs: HabitLog[],
  today: DateKey,
  threshold: number,
): Streaks {
  const from = firstActiveDate(habits) ?? today
  return streaks(progressByDay(habits, logs, from, today).map((day) => isSuccessful(day, threshold)))
}

export function habitStreaks(habit: Habit, logs: HabitLog[], today: DateKey): Streaks {
  return overallStreaks([habit], logs, today, 100)
}

/**
 * Percent of possible completions, or `null` when nothing was recorded.
 * Today only counts once it has a record, so the rate does not drop every morning.
 */
export function completionRate(days: DayProgress[], today: DateKey): number | null {
  if (!days.some(({ recorded }) => recorded)) return null
  const counted = days.filter(({ date, recorded }) => recorded || date < today)
  return percentOf(
    counted.reduce((sum, { completed }) => sum + completed, 0),
    counted.reduce((sum, { total }) => sum + total, 0),
  )
}

/** Value for a moon marker: `null` (dashed ring) when the day has no records. */
export function litShare({ completed, total, recorded }: DayProgress): number | null {
  return recorded && total > 0 ? completed / total : null
}
