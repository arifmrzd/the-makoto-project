import { ChevronLeft, ChevronRight } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { Link } from 'react-router'
import type { DateKey } from '@/types/entities'
import { addDays, addMonths, formatDate, monthGrid, weekStart } from '@/utils/date'
import { t } from '@/utils/language'
import { IconButton } from './Button'

/** A day is a link when it has `to`, a toggle when it has `onSelect`, and plain text otherwise. */
export interface CalendarDay {
  /** Read out after the date, for example "5 of 7 done". */
  status: string
  marker: ReactNode
  to?: string
  onSelect?: () => void
  selected?: boolean
}

interface MonthCalendarProps {
  today: DateKey
  describe: (date: DateKey) => CalendarDay
}

export function MonthCalendar({ today, describe }: MonthCalendarProps) {
  const [month, setMonth] = useState(today.slice(0, 7))
  const monday = weekStart(today)

  return (
    // Reaches into the card padding, which keeps each day 44px wide on a 360px phone.
    <div className="-mx-2.5">
      <div className="mb-3 flex items-center justify-between">
        <IconButton label={t('Bulan sebelumnya', 'Previous month')} onClick={() => setMonth(addMonths(month, -1))}>
          <ChevronLeft size={20} aria-hidden="true" />
        </IconButton>
        <p aria-live="polite" className="font-medium">
          {formatDate(`${month}-01`, 'month')}
        </p>
        <IconButton label={t('Bulan berikutnya', 'Next month')} onClick={() => setMonth(addMonths(month, 1))}>
          <ChevronRight size={20} aria-hidden="true" />
        </IconButton>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center">
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} aria-hidden="true" className="pb-1 text-xs text-muted">
            {formatDate(addDays(monday, i), 'weekday')}
          </span>
        ))}
        {monthGrid(month).map((date, index) =>
          date ? <DayCell key={date} date={date} isToday={date === today} {...describe(date)} /> : <span key={index} />,
        )}
      </div>
    </div>
  )
}

function DayCell({
  date,
  isToday,
  status,
  marker,
  to,
  onSelect,
  selected,
}: CalendarDay & { date: DateKey; isToday: boolean }) {
  const label = `${formatDate(date, 'long')}${isToday ? t(', hari ini', ', today') : ''}: ${status}`
  const className = `flex min-h-13 flex-col items-center justify-center gap-1 rounded-control ${isToday ? 'bg-raised' : ''} ${
    selected ? 'outline-2 -outline-offset-2 outline-accent' : ''
  }`
  const content = (
    <>
      <span aria-hidden="true" className={`numeric text-xs ${isToday ? 'font-semibold text-ink' : 'text-silver'}`}>
        {Number(date.slice(8))}
      </span>
      {marker}
    </>
  )
  if (to) {
    return (
      <Link to={to} aria-label={label} className={`${className} transition-colors hover:bg-raised`}>
        {content}
      </Link>
    )
  }
  if (onSelect) {
    return (
      <button
        type="button"
        aria-label={label}
        aria-pressed={selected}
        onClick={onSelect}
        className={`${className} transition-colors hover:bg-raised`}
      >
        {content}
      </button>
    )
  }
  return (
    <span role="img" aria-label={label} className={className}>
      {content}
    </span>
  )
}
