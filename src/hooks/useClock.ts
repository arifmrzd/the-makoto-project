import { useSyncExternalStore } from 'react'
import { toDateKey } from '@/utils/date'
import { t } from '@/utils/language'

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 30_000)
  document.addEventListener('visibilitychange', onChange)
  return () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', onChange)
  }
}

/** The local calendar date. Changes by itself at midnight. */
export function useToday(): string {
  return useSyncExternalStore(subscribe, () => toDateKey(new Date()))
}

export function greetingFor(hour: number): string {
  if (hour >= 4 && hour < 11) return t('Selamat pagi', 'Good morning')
  if (hour >= 11 && hour < 15) return t('Selamat siang', hour < 12 ? 'Good morning' : 'Good afternoon')
  if (hour >= 15 && hour < 18) return t('Selamat sore', 'Good afternoon')
  return t('Selamat malam', 'Good evening')
}

export function useGreeting(): string {
  return useSyncExternalStore(subscribe, () => greetingFor(new Date().getHours()))
}
