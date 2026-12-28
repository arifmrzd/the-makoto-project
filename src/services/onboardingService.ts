import { db } from '@/db/database'
import { PROFILE_ID, seedProgram, SETTINGS_ID } from '@/db/seed'
import type { DateKey } from '@/types/entities'
import { timestamp } from '@/utils/date'
import { type ProfileInput, profileInputSchema } from './profileService'

export async function completeOnboarding(input: ProfileInput, today: DateKey) {
  const profile = profileInputSchema.parse(input)
  const now = timestamp()
  const stamps = { createdAt: now, updatedAt: now }
  await db.transaction(
    'rw',
    [db.userProfile, db.phases, db.weeks, db.tasks, db.habits, db.appSettings],
    async () => {
      await db.userProfile.put({ id: PROFILE_ID, ...profile, ...stamps })
      await seedProgram(profile.startDate < today ? profile.startDate : today, now)
      await db.appSettings.put({
        id: SETTINGS_ID,
        theme: 'dark',
        successThreshold: 70,
        reminderEnabled: false,
        reminderTime: '21:00',
        onboardingCompletedAt: now,
        lastBackupAt: null,
        ...stamps,
      })
    },
  )
}
