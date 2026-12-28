import { describe, expect, it } from 'vitest'
import { makeTask, makeWeek } from '@/test/factories'
import { journeyProgress, nextWeek, weekProgress } from './journeyStats'

describe('weekProgress', () => {
  it('adds up steps, capping each task at its target', () => {
    const tasks = [
      makeTask({
        target: 5,
        completedDates: ['2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04', '2027-01-05', '2027-01-06'],
      }),
      makeTask({ target: 5, completedDates: ['2027-01-01'] }),
      makeTask({ cadence: 'weekly', target: 1 }),
      makeTask({ cadence: 'weekly', target: 1, completedDates: ['2027-01-03'] }),
    ]
    expect(weekProgress(tasks)).toEqual({ done: 7, target: 12, percent: 58 })
  })

  it('is zero without tasks', () => {
    expect(weekProgress([])).toEqual({ done: 0, target: 0, percent: 0 })
  })
})

describe('journeyProgress', () => {
  it('counts closed weeks out of all weeks', () => {
    const weeks = Array.from({ length: 12 }, (_, i) =>
      makeWeek({ number: i + 1, completedAt: i < 3 ? '2027-01-20T00:00:00.000Z' : null }),
    )
    expect(journeyProgress(weeks)).toEqual({ completed: 3, total: 12, percent: 25 })
  })
})

describe('nextWeek', () => {
  it('recommends the earliest week that is still open', () => {
    const closed = '2027-01-20T00:00:00.000Z'
    const weeks = [
      makeWeek({ number: 3 }),
      makeWeek({ number: 1, completedAt: closed }),
      makeWeek({ number: 2 }),
      makeWeek({ number: 4, completedAt: closed }),
    ]
    expect(nextWeek(weeks)?.number).toBe(2)
    expect(nextWeek([makeWeek({ completedAt: closed })])).toBeUndefined()
  })
})
