import { beforeEach, describe, expect, it } from 'vitest'
import { onboard, freshDatabase } from '@/test/db'
import { makeScores } from '@/test/factories'
import { listAssessments, submitAssessment } from './assessmentService'

freshDatabase()
beforeEach(() => onboard())

describe('submitAssessment', () => {
  it('stores the scores with the program week of that date', async () => {
    await submitAssessment({ scores: makeScores(4), reflection: ' Lebih tenang ' }, '2027-01-12')
    expect(await listAssessments()).toMatchObject([
      { date: '2027-01-12', weekNumber: 2, scores: makeScores(4), reflection: 'Lebih tenang' },
    ])
  })

  it('leaves the week empty outside the program', async () => {
    await submitAssessment({ scores: makeScores(4), reflection: '' }, '2027-01-01')
    expect((await listAssessments())[0]?.weekNumber).toBeNull()
  })

  it('requires all seven dimensions', async () => {
    const { empathy: _, ...incomplete } = makeScores(3)
    await expect(submitAssessment({ scores: incomplete as never, reflection: '' }, '2027-01-12')).rejects.toThrow()
    expect(await listAssessments()).toEqual([])
  })

  it.each([0, 6, 3.5])('rejects a score of %d', async (value) => {
    await expect(
      submitAssessment({ scores: makeScores(3, { empathy: value }), reflection: '' }, '2027-01-12'),
    ).rejects.toThrow()
  })

  it('adds a new entry and never overwrites an earlier one', async () => {
    await submitAssessment({ scores: makeScores(2), reflection: 'pertama' }, '2027-01-12')
    await new Promise((resolve) => setTimeout(resolve, 2))
    await submitAssessment({ scores: makeScores(4), reflection: 'kedua' }, '2027-01-12')
    expect((await listAssessments()).map(({ reflection }) => reflection)).toEqual(['pertama', 'kedua'])
  })
})
