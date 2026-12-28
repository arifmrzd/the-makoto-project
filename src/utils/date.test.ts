import { describe, expect, it } from 'vitest'
import {
  addDays,
  dateRange,
  daysBetween,
  formatRange,
  isDateKey,
  monthGrid,
  toDateKey,
  weekStart,
} from './date'

describe('toDateKey', () => {
  it('uses the local calendar date, not UTC', () => {
    // 18:30 UTC is already 01:30 the next day in Jakarta, the timezone the suite runs in.
    expect(toDateKey(new Date('2026-12-27T18:30:00Z'))).toBe('2026-12-28')
  })
})

describe('isDateKey', () => {
  it.each(['2026-12-27', '2028-02-29'])('accepts %s', (value) => {
    expect(isDateKey(value)).toBe(true)
  })

  it.each(['2026-02-30', '2027-02-29', '2026-1-5', '2026-13-01', '', 'kemarin', '2026-12-27T00:00'])(
    'rejects %j',
    (value) => {
      expect(isDateKey(value)).toBe(false)
    },
  )
})

describe('date arithmetic', () => {
  it('adds days across month and year ends', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29')
  })

  it('counts calendar days between two dates', () => {
    expect(daysBetween('2026-12-27', '2027-01-03')).toBe(7)
    expect(daysBetween('2027-01-03', '2026-12-27')).toBe(-7)
  })

  it('starts the week on Monday', () => {
    expect(weekStart('2026-12-27')).toBe('2026-12-21')
    expect(weekStart('2026-12-21')).toBe('2026-12-21')
  })

  it('lists an inclusive range and returns nothing when it is reversed', () => {
    expect(dateRange('2026-12-30', '2027-01-01')).toEqual(['2026-12-30', '2026-12-31', '2027-01-01'])
    expect(dateRange('2027-01-01', '2026-12-30')).toEqual([])
  })
})

describe('monthGrid', () => {
  it('pads the first week so columns run Monday to Sunday', () => {
    const grid = monthGrid('2027-01')
    // 1 January 2027 is a Friday.
    expect(grid.slice(0, 5)).toEqual([null, null, null, null, '2027-01-01'])
    expect(grid.filter(Boolean)).toHaveLength(31)
    expect(grid.length % 7).toBe(0)
  })
})

describe('formatRange', () => {
  it('names the month once when both dates share it', () => {
    expect(formatRange('2026-12-14', '2026-12-20')).toBe('14 sampai 20 Des')
  })

  it('names both months when the range crosses into another one', () => {
    expect(formatRange('2026-12-28', '2027-01-03')).toBe('28 Des sampai 3 Jan')
  })

  it('can spell the month and year out', () => {
    expect(formatRange('2026-12-21', '2026-12-27', 'long')).toBe('21 sampai 27 Desember 2026')
  })
})
