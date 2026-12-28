import type { DateKey } from '@/types/entities'
import { dayProgress } from '@/utils/habitStats'
import { noun, t } from '@/utils/language'
import { listHabitLogs, listHabits } from './habitService'

/** Without a push server, notifications can only come from an app that is still running. */
export const remindersSupported = () => 'Notification' in globalThis && 'serviceWorker' in navigator

/** Whether today's `time` (HH:MM) passed between two checks. Opening the app later does not trigger it. */
export function reminderDue(time: string, lastCheck: Date, now: Date): boolean {
  const [hours = 0, minutes = 0] = time.split(':').map(Number)
  const due = new Date(now)
  due.setHours(hours, minutes, 0, 0)
  return lastCheck < due && due <= now
}

export async function showReminder(today: DateKey) {
  if (Notification.permission !== 'granted') return
  const [habits, logs] = await Promise.all([listHabits(), listHabitLogs()])
  const { completed, total } = dayProgress(habits, logs, today)
  if (completed === total) return
  const open = total - completed
  const registration = await navigator.serviceWorker.ready
  await registration.showNotification(t('Waktunya melihat kembali harimu', 'Time to look back on your day'), {
    body: `${open} ${noun(open, 'kebiasaan belum ditandai', 'habit is still open', 'habits are still open')} ${t('hari ini', 'today')}.`,
    icon: 'pwa-192x192.png',
    // One tag, so several open tabs replace each other's reminder instead of stacking up.
    tag: 'daily-reminder',
  })
}
