import type { ReactNode } from 'react'
import { CheckItem } from '@/components/ui/CheckItem'
import { setHabitCompletion } from '@/services/habitService'
import { attempt } from '@/stores/uiStore'
import type { DateKey, Habit, HabitLog } from '@/types/entities'
import { isActiveOn } from '@/utils/habitStats'
import { t } from '@/utils/language'

interface HabitChecklistProps {
  habits: Habit[]
  logs: HabitLog[]
  date: DateKey
  disabled?: boolean
  /** Shows the short explanation under each name. */
  detailed?: boolean
  trailing?: (habit: Habit) => ReactNode
}

export function HabitChecklist({ habits, logs, date, disabled, detailed, trailing }: HabitChecklistProps) {
  const active = habits.filter((habit) => isActiveOn(habit, date))
  const done = new Set(logs.filter((log) => log.date === date && log.completed).map(({ habitId }) => habitId))
  if (active.length === 0) {
    return (
      <p className="text-sm text-muted">
        {t('Tidak ada kebiasaan aktif pada tanggal ini.', 'No active habits on this date.')}
      </p>
    )
  }
  return (
    <ul className="-mx-2.5">
      {active.map((habit) => (
        <li key={habit.id} className="flex items-center gap-1">
          <CheckItem
            label={habit.name}
            description={detailed ? habit.description : undefined}
            checked={done.has(habit.id)}
            disabled={disabled}
            onChange={(checked) => attempt(setHabitCompletion(habit.id, date, checked))}
          />
          {trailing?.(habit)}
        </li>
      ))}
    </ul>
  )
}
