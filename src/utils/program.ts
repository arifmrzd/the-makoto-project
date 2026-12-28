import type { DateKey, Phase } from '@/types/entities'
import { addDays, daysBetween, formatDate } from './date'

export const TOTAL_WEEKS = 12
const WEEKS_PER_PHASE = 3

export type ProgramPosition =
  | { status: 'upcoming'; startsIn: number }
  | { status: 'active'; week: number; day: number }
  | { status: 'finished' }

export function getProgramPosition(startDate: DateKey, today: DateKey): ProgramPosition {
  const elapsed = daysBetween(startDate, today)
  if (elapsed < 0) return { status: 'upcoming', startsIn: -elapsed }
  if (elapsed >= TOTAL_WEEKS * 7) return { status: 'finished' }
  return { status: 'active', week: Math.floor(elapsed / 7) + 1, day: (elapsed % 7) + 1 }
}

export function weekDates(startDate: DateKey, week: number): { from: DateKey; to: DateKey } {
  const from = addDays(startDate, (week - 1) * 7)
  return { from, to: addDays(from, 6) }
}

export function phaseNumberOf(week: number): number {
  return Math.ceil(week / WEEKS_PER_PHASE)
}

export function describeProgram(startDate: DateKey, today: DateKey, phases: Phase[]): string {
  const position = getProgramPosition(startDate, today)
  if (position.status === 'upcoming') {
    return `Program dimulai ${formatDate(startDate, 'long')}, ${position.startsIn} hari lagi`
  }
  if (position.status === 'finished') return 'Jadwal 12 minggu sudah selesai'
  const phase = phases.find(({ number }) => number === phaseNumberOf(position.week))
  return `Minggu ${position.week} dari ${TOTAL_WEEKS}, fase ${phase?.name}`
}
