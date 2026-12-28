import { beforeEach } from 'vitest'
import { db } from '@/db/database'
import { completeOnboarding } from '@/services/onboardingService'

export function freshDatabase() {
  beforeEach(async () => {
    await db.delete()
    await db.open()
  })
}

export const TODAY = '2027-01-06'

export async function onboard(startDate = '2027-01-04') {
  await completeOnboarding({ displayName: 'Arif', motto: 'Tenang dan jujur', startDate }, TODAY)
}
