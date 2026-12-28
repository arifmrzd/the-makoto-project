import { Link } from 'react-router'
import { MoonDial } from '@/components/ui/MoonDial'
import { MoonPhase } from '@/components/ui/MoonPhase'
import { useApp } from '@/hooks/useApp'
import { useGreeting } from '@/hooks/useClock'
import type { Habit, HabitLog, Phase } from '@/types/entities'
import { addDays, formatDate, weekStart } from '@/utils/date'
import {
  type DayProgress,
  dayProgress,
  isSuccessful,
  litShare,
  progressByDay,
  requiredHabits,
} from '@/utils/habitStats'
import { t } from '@/utils/language'
import { percentOf } from '@/utils/percent'
import { describeProgram } from '@/utils/program'

interface HomeHeroProps {
  habits: Habit[]
  logs: HabitLog[]
  phases: Phase[]
}

export function HomeHero({ habits, logs, phases }: HomeHeroProps) {
  const { profile, settings, today } = useApp()
  const greeting = useGreeting()
  const progress = dayProgress(habits, logs, today)
  const monday = weekStart(today)

  return (
    <section aria-labelledby="greeting">
      <h1 id="greeting" className="text-3xl break-words sm:text-4xl">
        {greeting}, {profile.displayName}
      </h1>
      <p className="mt-2 text-silver">{formatDate(today, 'full')}</p>
      <p className="text-silver">{describeProgram(profile.startDate, today, phases)}</p>

      <div className="mt-8 flex items-center gap-6 sm:gap-8">
        <MoonDial value={percentOf(progress.completed, progress.total) / 100} className="size-36 shrink-0 sm:size-52" />
        <div className="min-w-0">
          <p className="numeric text-5xl font-medium sm:text-6xl">{percentOf(progress.completed, progress.total)}%</p>
          <p className="mt-2 text-silver">
            {t(
              `${progress.completed} dari ${progress.total} kebiasaan selesai`,
              `${progress.completed} of ${progress.total} habits done`,
            )}
          </p>
          <p className="mt-1 text-sm text-muted">{describeGoal(progress, settings.successThreshold)}</p>
        </div>
      </div>

      <ol aria-label={t('Kebiasaan minggu ini', 'Habits this week')} className="-mx-2.5 mt-8 flex max-w-lg justify-between">
        {progressByDay(habits, logs, monday, addDays(monday, 6)).map((day) => (
          <WeekDay key={day.date} day={day} today={today} />
        ))}
      </ol>
    </section>
  )
}

function WeekDay({ day, today }: { day: DayProgress; today: string }) {
  const isToday = day.date === today
  const status =
    day.date > today
      ? t('belum tiba', 'still to come')
      : day.recorded
        ? t(`${day.completed} dari ${day.total} selesai`, `${day.completed} of ${day.total} done`)
        : t('tidak ada catatan', 'no record')
  return (
    <li>
      <Link
        to={`/habits/day/${day.date}`}
        aria-label={`${formatDate(day.date, 'full')}: ${status}`}
        className={`flex min-h-16 min-w-11 flex-col items-center justify-center gap-1.5 rounded-control px-1 text-xs transition-colors hover:bg-surface ${
          isToday ? 'font-semibold text-ink' : 'text-muted'
        }`}
      >
        <MoonPhase value={litShare(day)} size={26} className={day.date > today ? 'opacity-50' : undefined} />
        {formatDate(day.date, 'weekday')}
      </Link>
    </li>
  )
}

function describeGoal(progress: DayProgress, threshold: number): string {
  const successful = isSuccessful(progress, threshold)
  if (successful === null) return t('Belum ada kebiasaan aktif hari ini.', 'No active habits today.')
  if (successful) return t('Hari ini terhitung berhasil.', 'Today counts as a successful day.')
  const missing = requiredHabits(progress.total, threshold) - progress.completed
  return t(`${missing} lagi supaya hari ini terhitung berhasil.`, `${missing} more to make today a successful day.`)
}
