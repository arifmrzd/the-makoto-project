import { describe, expect, it } from 'vitest'
import { makeHabit, makeLog } from '@/test/factories'
import type { Habit, HabitLog } from '@/types/entities'
import {
  completionRate,
  dayProgress,
  habitStreaks,
  isActiveOn,
  isSuccessful,
  overallStreaks,
  progressByDay,
  requiredHabits,
  streaks,
} from './habitStats'

const habits = (count: number, from = '2027-01-01') =>
  Array.from({ length: count }, (_, order) => makeHabit({ order, activePeriods: [{ from, to: null }] }))

describe('isActiveOn', () => {
  it('follows every active period', () => {
    const habit = makeHabit({
      activePeriods: [
        { from: '2027-01-01', to: '2027-01-05' },
        { from: '2027-01-10', to: null },
      ],
    })
    expect(['2026-12-31', '2027-01-01', '2027-01-05', '2027-01-06', '2027-01-10'].map((d) => isActiveOn(habit, d)))
      .toEqual([false, true, true, false, true])
  })
})

describe('dayProgress', () => {
  it('counts completed habits against habits active on that date', () => {
    const list = habits(7)
    const logs = list.slice(0, 5).map((habit) => makeLog(habit, '2027-01-02'))
    expect(dayProgress(list, logs, '2027-01-02')).toEqual({
      date: '2027-01-02',
      completed: 5,
      total: 7,
      recorded: true,
    })
  })

  it('tells a day with no records apart from a day recorded as zero', () => {
    const list = habits(2)
    const untouched = dayProgress(list, [], '2027-01-02')
    const zero = dayProgress(list, [makeLog(list[0]!, '2027-01-02', false)], '2027-01-02')
    expect(untouched).toMatchObject({ completed: 0, recorded: false })
    expect(zero).toMatchObject({ completed: 0, recorded: true })
  })

  it('ignores logs of a habit that was not active that day', () => {
    const active = makeHabit()
    const archived = makeHabit({ activePeriods: [{ from: '2027-01-01', to: '2027-01-01' }] })
    const logs = [makeLog(active, '2027-01-02'), makeLog(archived, '2027-01-02')]
    expect(dayProgress([active, archived], logs, '2027-01-02')).toMatchObject({ completed: 1, total: 1 })
  })
})

describe('isSuccessful', () => {
  it('accepts a day exactly on the threshold', () => {
    expect(isSuccessful({ completed: 7, total: 10 }, 70)).toBe(true)
  })

  it('needs 5 of the 7 default habits at 70%', () => {
    expect(isSuccessful({ completed: 4, total: 7 }, 70)).toBe(false)
    expect(isSuccessful({ completed: 5, total: 7 }, 70)).toBe(true)
  })

  it('does not apply to a day without active habits', () => {
    expect(isSuccessful({ completed: 0, total: 0 }, 70)).toBeNull()
  })
})

describe('requiredHabits', () => {
  it('is the smallest number of completions that makes a day successful', () => {
    for (const threshold of [10, 50, 60, 70, 80, 90, 100]) {
      for (let total = 1; total <= 12; total++) {
        const required = requiredHabits(total, threshold)
        expect(isSuccessful({ completed: required, total }, threshold)).toBe(true)
        expect(isSuccessful({ completed: required - 1, total }, threshold)).toBe(false)
      }
    }
  })
})

describe('streaks', () => {
  it('counts back from today', () => {
    expect(streaks([false, true, true, true])).toEqual({ current: 3, longest: 3 })
  })

  it('keeps yesterday’s streak alive while today is unfinished', () => {
    expect(streaks([true, true, false])).toEqual({ current: 2, longest: 2 })
  })

  it('resets the current streak after a missed day but keeps the longest', () => {
    expect(streaks([true, true, true, false, true])).toEqual({ current: 1, longest: 3 })
    expect(streaks([true, true, true, false, false])).toEqual({ current: 0, longest: 3 })
  })

  it('skips days that do not apply', () => {
    expect(streaks([true, null, null, true, true])).toEqual({ current: 3, longest: 3 })
  })

  it('is zero without any days', () => {
    expect(streaks([])).toEqual({ current: 0, longest: 0 })
  })
})

describe('overallStreaks', () => {
  it('uses the configured threshold', () => {
    const list = habits(2)
    const logs = ['2027-01-01', '2027-01-02'].map((date) => makeLog(list[0]!, date))
    expect(overallStreaks(list, logs, '2027-01-02', 50)).toEqual({ current: 2, longest: 2 })
    expect(overallStreaks(list, logs, '2027-01-02', 70)).toEqual({ current: 0, longest: 0 })
  })

  it('does not change past days when a habit is added later', () => {
    const old = makeHabit()
    const added = makeHabit({ activePeriods: [{ from: '2027-01-04', to: null }] })
    const logs = ['2027-01-01', '2027-01-02', '2027-01-03'].map((date) => makeLog(old, date))
    expect(overallStreaks([old, added], logs, '2027-01-04', 70)).toEqual({ current: 3, longest: 3 })
  })
})

describe('habitStreaks', () => {
  it('survives a period in which the habit was archived', () => {
    const habit = makeHabit({
      activePeriods: [
        { from: '2027-01-01', to: '2027-01-02' },
        { from: '2027-01-10', to: null },
      ],
    })
    const logs = ['2027-01-01', '2027-01-02', '2027-01-10'].map((date) => makeLog(habit, date))
    expect(habitStreaks(habit, logs, '2027-01-10')).toEqual({ current: 3, longest: 3 })
  })
})

describe('completionRate', () => {
  const rate = (list: Habit[], logs: HabitLog[], from: string, to: string, today = '2027-02-01') =>
    completionRate(progressByDay(list, logs, from, to), today)

  it('averages over every active habit and day in the range', () => {
    const list = habits(2)
    const logs = [makeLog(list[0]!, '2027-01-01'), makeLog(list[1]!, '2027-01-01'), makeLog(list[0]!, '2027-01-02')]
    expect(rate(list, logs, '2027-01-01', '2027-01-02')).toBe(75)
  })

  it('counts a past day without records as not done once the range has a record', () => {
    const list = habits(1)
    expect(rate(list, [makeLog(list[0]!, '2027-01-01')], '2027-01-01', '2027-01-02')).toBe(50)
  })

  it('leaves today out until it has a record', () => {
    const list = habits(2)
    const yesterday = list.map((habit) => makeLog(habit, '2027-01-01'))
    const range = ['2027-01-01', '2027-01-07', '2027-01-02'] as const
    expect(rate(list, yesterday, ...range)).toBe(100)
    expect(rate(list, [...yesterday, makeLog(list[0]!, '2027-01-02')], ...range)).toBe(75)
  })

  it('returns null, not zero, when nothing was recorded', () => {
    expect(rate(habits(2), [], '2027-01-01', '2027-01-07')).toBeNull()
  })

  it('returns zero when the days were recorded without any completion', () => {
    const list = habits(1)
    expect(rate(list, [makeLog(list[0]!, '2027-01-01', false)], '2027-01-01', '2027-01-01')).toBe(0)
  })
})
