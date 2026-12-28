import { z } from 'zod'
import { t } from './language'

/** An error whose message is written for the user. */
export class AppError extends Error {}

export function errorMessage(error: unknown): string {
  if (error instanceof AppError) return error.message
  if (error instanceof z.ZodError) {
    return error.issues[0]?.message ?? t('Data tidak valid.', 'This data is not valid.')
  }
  if (error instanceof Error && /quota/i.test(`${error.name} ${error.message}`)) {
    return t(
      'Ruang penyimpanan penuh. Kosongkan ruang di perangkat ini, lalu coba lagi.',
      'Storage is full. Free up space on this device, then try again.',
    )
  }
  return t(
    'Data tidak bisa disimpan. Muat ulang aplikasi, lalu coba lagi.',
    'The data could not be saved. Reload the app, then try again.',
  )
}

/** First message per field, for showing next to form controls. */
export function fieldErrors<T extends object>(schema: z.ZodType<T>, value: unknown): Partial<Record<keyof T, string>> {
  const result = schema.safeParse(value)
  if (result.success) return {}
  const errors: Partial<Record<keyof T, string>> = {}
  for (const { path, message } of result.error.issues) errors[path[0] as keyof T] ??= message
  return errors
}
