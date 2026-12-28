import { z } from 'zod'

/** An error whose message is written for the user. */
export class AppError extends Error {}

export function errorMessage(error: unknown): string {
  if (error instanceof AppError) return error.message
  if (error instanceof z.ZodError) return error.issues[0]?.message ?? 'Data tidak valid.'
  if (error instanceof Error && /quota/i.test(`${error.name} ${error.message}`)) {
    return 'Ruang penyimpanan penuh. Kosongkan ruang di perangkat ini, lalu coba lagi.'
  }
  return 'Data tidak bisa disimpan. Muat ulang aplikasi, lalu coba lagi.'
}

/** First message per field, for showing next to form controls. */
export function fieldErrors<T extends object>(schema: z.ZodType<T>, value: unknown): Partial<Record<keyof T, string>> {
  const result = schema.safeParse(value)
  if (result.success) return {}
  const errors: Partial<Record<keyof T, string>> = {}
  for (const { path, message } of result.error.issues) errors[path[0] as keyof T] ??= message
  return errors
}
