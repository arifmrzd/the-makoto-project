import type { z } from 'zod'
import { db } from '@/db/database'
import { appSettingsSchema } from '@/types/entities'
import { timestamp } from '@/utils/date'

const settingsPatchSchema = appSettingsSchema
  .pick({
    theme: true,
    successThreshold: true,
    reminderEnabled: true,
    reminderTime: true,
    lastBackupAt: true,
  })
  .partial()

export function getSettings() {
  return db.appSettings.toCollection().first()
}

export async function updateSettings(patch: z.infer<typeof settingsPatchSchema>) {
  const changes = settingsPatchSchema.parse(patch)
  await db.appSettings.toCollection().modify({ ...changes, updatedAt: timestamp() })
}
