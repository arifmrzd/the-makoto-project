import { describe, expect, it } from 'vitest'
import { makeAssessment, makeHabit, makeJournal, makeLog, makeScores, makeTask } from '@/test/factories'
import type { DateKey } from '@/types/entities'
import { weeklySummaries } from './analytics'

const START = '2027-01-06' // A Wednesday, so program weeks run Wednesday to Tuesday.
const habit = makeHabit({ activePeriods: [{ from: START, to: null }] })
const empty = { habits: [habit], logs: [], tasks: [], journals: [], assessments: [] }

const summarize = (data: Partial<typeof empty> | object, today: DateKey, limit: number | null = null) =>
  weeklySummaries({ ...empty, ...data }, START, today, limit)

describe('weeklySummaries', () => {
  it('follows the program weeks, oldest first, up to the current week', () => {
    expect(summarize({}, '2027-01-21')).toMatchObject([
      { number: 1, from: '2027-01-06', to: '2027-01-12' },
      { number: 2, from: '2027-01-13', to: '2027-01-19' },
      { number: 3, from: '2027-01-20', to: '2027-01-26' },
    ])
  })

  it('leaves out the number before week 1 and after week 12', () => {
    const early = makeJournal({ date: '2027-01-05' })
    expect(summarize({ journals: [early] }, '2027-01-07').map(({ number }) => number)).toEqual([null, 1])
    expect(summarize({}, '2027-04-01', 2).map(({ number }) => number)).toEqual([12, null])
  })

  it('starts at the first record, so weeks before the app was used are not shown as missed', () => {
    expect(summarize({}, '2027-01-14', 12)).toHaveLength(2)
  })

  it('keeps only the latest weeks when there is a limit', () => {
    expect(summarize({}, '2027-03-01', 4).map(({ number }) => number)).toEqual([5, 6, 7, 8])
  })

  it('tells a week without records from a week with a recorded zero', () => {
    const logs = [makeLog(habit, '2027-01-14', false)]
    expect(summarize({ logs }, '2027-01-21')).toMatchObject([
      { habitRate: null, recordedDays: 0 },
      { habitRate: 0, recordedDays: 1 },
      { habitRate: null, recordedDays: 0 },
    ])
  })

  it('does not count the days of this week that are still to come', () => {
    const logs = [makeLog(habit, '2027-01-06'), makeLog(habit, '2027-01-07')]
    expect(summarize({ logs }, '2027-01-07')).toMatchObject([{ habitRate: 100, recordedDays: 2 }])
  })

  it('counts task checks and journals on the week of their date', () => {
    const tasks = [
      makeTask({ completedDates: ['2027-01-06', '2027-01-13', '2027-01-14'] }),
      makeTask({ completedDates: ['2027-01-14'] }),
    ]
    const journals = [makeJournal({ date: '2027-01-12' }), makeJournal({ date: '2027-01-13' })]
    expect(summarize({ tasks, journals }, '2027-01-14')).toMatchObject([
      { tasks: 1, journals: 1 },
      { tasks: 3, journals: 1 },
    ])
  })

  it('uses the last assessment of a week, and null when there is none', () => {
    const first = makeAssessment({ date: '2027-01-08', scores: makeScores(2) })
    const second = makeAssessment({ date: '2027-01-08', scores: makeScores(4) })
    const weeks = summarize({ assessments: [first, second] }, '2027-01-14')
    expect(weeks.map(({ assessment }) => assessment?.id ?? null)).toEqual([second.id, null])
  })
})
