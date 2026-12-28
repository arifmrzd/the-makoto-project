import { describe, expect, it } from 'vitest'
import { PHASES } from '@/constants/phases'
import type { Phase } from '@/types/entities'
import { describeProgram, getProgramPosition, phaseNumberOf, weekDates } from './program'

const start = '2027-01-04'

describe('getProgramPosition', () => {
  it('starts on day 1 of week 1', () => {
    expect(getProgramPosition(start, start)).toEqual({ status: 'active', week: 1, day: 1 })
  })

  it('moves to week 2 on the eighth day', () => {
    expect(getProgramPosition(start, '2027-01-10')).toEqual({ status: 'active', week: 1, day: 7 })
    expect(getProgramPosition(start, '2027-01-11')).toEqual({ status: 'active', week: 2, day: 1 })
  })

  it('stays active through day 84 and finishes on day 85', () => {
    expect(getProgramPosition(start, '2027-03-28')).toEqual({ status: 'active', week: 12, day: 7 })
    expect(getProgramPosition(start, '2027-03-29')).toEqual({ status: 'finished' })
  })

  it('reports how many days remain when the program starts in the future', () => {
    expect(getProgramPosition(start, '2027-01-01')).toEqual({ status: 'upcoming', startsIn: 3 })
  })
})

describe('weekDates', () => {
  it('returns the first and last day of a program week', () => {
    expect(weekDates(start, 1)).toEqual({ from: '2027-01-04', to: '2027-01-10' })
    expect(weekDates(start, 12)).toEqual({ from: '2027-03-22', to: '2027-03-28' })
  })
})

describe('phaseNumberOf', () => {
  it('groups three weeks per phase', () => {
    expect([1, 3, 4, 6, 7, 9, 10, 12].map(phaseNumberOf)).toEqual([1, 1, 2, 2, 3, 3, 4, 4])
  })
})

describe('describeProgram', () => {
  const phases = PHASES as Phase[]

  it('names the week and phase, or says when the program starts or that it ended', () => {
    expect(describeProgram(start, '2027-01-27', phases)).toBe('Minggu 4 dari 12, fase Ketenangan')
    expect(describeProgram(start, '2027-01-01', phases)).toBe('Program dimulai 4 Januari 2027, 3 hari lagi')
    expect(describeProgram(start, '2027-03-29', phases)).toBe('Jadwal 12 minggu sudah selesai')
  })
})
