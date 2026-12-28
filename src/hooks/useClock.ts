import { useSyncExternalStore } from 'react'
import { toDateKey } from '@/utils/date'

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
  if (hour >= 4 && hour < 11) return 'Selamat pagi'
  if (hour >= 11 && hour < 15) return 'Selamat siang'
  if (hour >= 15 && hour < 18) return 'Selamat sore'
  return 'Selamat malam'
}

export function useGreeting(): string {
  return useSyncExternalStore(subscribe, () => greetingFor(new Date().getHours()))
}
