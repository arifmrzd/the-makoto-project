import { describe, expect, it } from 'vitest'
import { makeScores } from '@/test/factories'
import { averageScore } from './assessmentStats'

describe('averageScore', () => {
  it('averages the seven dimensions', () => {
    expect(averageScore(makeScores(4))).toBe(4)
    expect(averageScore(makeScores(3, { empathy: 5, discipline: 1, communication: 4 }))).toBeCloseTo(22 / 7)
  })
})
