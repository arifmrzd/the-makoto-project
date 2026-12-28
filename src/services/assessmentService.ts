import type { z } from 'zod'
import { db } from '@/db/database'
import { assessmentSchema, type DateKey } from '@/types/entities'
import { timestamp } from '@/utils/date'
import { newId } from '@/utils/id'
import { getProgramPosition } from '@/utils/program'
import { getProfile } from './profileService'

const assessmentInputSchema = assessmentSchema.pick({ scores: true, reflection: true })
export type AssessmentInput = z.infer<typeof assessmentInputSchema>

export async function listAssessments() {
  const assessments = await db.assessments.toArray()
  return assessments.sort(
    (a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt),
  )
}

/** Always adds a new row, so earlier assessments are never overwritten. */
export async function submitAssessment(input: AssessmentInput, today: DateKey) {
  const { scores, reflection } = assessmentInputSchema.parse(input)
  const profile = await getProfile()
  const position = profile && getProgramPosition(profile.startDate, today)
  await db.assessments.add({
    id: newId(),
    date: today,
    weekNumber: position?.status === 'active' ? position.week : null,
    scores,
    reflection: reflection.trim(),
    createdAt: timestamp(),
  })
}
