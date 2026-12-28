import { useEffect } from 'react'
import { reminderDue, showReminder } from '@/services/reminderService'
import type { AppSettings } from '@/types/entities'
import { toDateKey } from '@/utils/date'

export function useReminder({ reminderEnabled, reminderTime }: AppSettings) {
  useEffect(() => {
    if (!reminderEnabled) return
    let lastCheck = new Date()
    const timer = setInterval(() => {
      const now = new Date()
      if (reminderDue(reminderTime, lastCheck, now)) showReminder(toDateKey(now)).catch(console.error)
      lastCheck = now
    }, 20_000)
    return () => clearInterval(timer)
  }, [reminderEnabled, reminderTime])
}
