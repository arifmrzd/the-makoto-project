import { locale, t } from './language'

const DAY_MS = 86_400_000

// Calendar math runs on UTC midnights so daylight-saving shifts can never drop or repeat a day.
const toUtc = (key: string) => Date.parse(`${key}T00:00:00Z`)
const fromUtc = (ms: number) => new Date(ms).toISOString().slice(0, 10)

export function toDateKey(date: Date): string {
  const pad = (value: number, length = 2) => String(value).padStart(length, '0')
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function isDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const ms = toUtc(value)
  return !Number.isNaN(ms) && fromUtc(ms) === value
}

export function addDays(key: string, amount: number): string {
  return fromUtc(toUtc(key) + amount * DAY_MS)
}

export function daysBetween(from: string, to: string): number {
  return Math.round((toUtc(to) - toUtc(from)) / DAY_MS)
}

export function weekStart(key: string): string {
  const mondayIndex = (new Date(toUtc(key)).getUTCDay() + 6) % 7
  return addDays(key, -mondayIndex)
}

export function dateRange(from: string, to: string): string[] {
  const length = daysBetween(from, to) + 1
  return length > 0 ? Array.from({ length }, (_, i) => addDays(from, i)) : []
}

/** Days of a `YYYY-MM` month as rows of seven, Monday first. `null` pads cells outside the month. */
export function monthGrid(month: string): (string | null)[] {
  const first = `${month}-01`
  const last = addDays(`${addMonths(month, 1)}-01`, -1)
  const cells = dateRange(weekStart(first), addDays(weekStart(last), 6))
  return cells.map((key) => (key.startsWith(month) ? key : null))
}

export function addMonths(month: string, amount: number): string {
  const [year = 0, index = 1] = month.split('-').map(Number)
  return new Date(Date.UTC(year, index - 1 + amount, 1)).toISOString().slice(0, 7)
}

const formats = {
  full: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
  long: { day: 'numeric', month: 'long', year: 'numeric' },
  short: { day: 'numeric', month: 'short' },
  weekday: { weekday: 'short' },
  month: { month: 'long', year: 'numeric' },
} satisfies Record<string, Intl.DateTimeFormatOptions>

export function formatDate(key: string, style: keyof typeof formats): string {
  return new Intl.DateTimeFormat(locale, { ...formats[style], timeZone: 'UTC' }).format(toUtc(key))
}

export function formatRange(from: string, to: string, style: 'short' | 'long' = 'short'): string {
  const start = from.slice(0, 7) === to.slice(0, 7) ? Number(from.slice(8)) : formatDate(from, style)
  return `${start} ${t('sampai', 'to')} ${formatDate(to, style)}`
}

export function formatTimestamp(iso: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeStyle: 'short' }).format(new Date(iso))
}

export function timestamp(): string {
  return new Date().toISOString()
}
