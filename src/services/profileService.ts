import type { z } from 'zod'
import { db } from '@/db/database'
import { userProfileSchema } from '@/types/entities'
import { timestamp } from '@/utils/date'

export const profileInputSchema = userProfileSchema.pick({
  displayName: true,
  motto: true,
  startDate: true,
})
export type ProfileInput = z.infer<typeof profileInputSchema>

export function getProfile() {
  return db.userProfile.toCollection().first()
}

export async function updateProfile(input: ProfileInput) {
  const changes = profileInputSchema.parse(input)
  await db.userProfile.toCollection().modify({ ...changes, updatedAt: timestamp() })
}
