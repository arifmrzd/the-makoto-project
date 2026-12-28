import { ChevronRight, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { HabitChecklist } from '@/components/habits/HabitChecklist'
import { HabitFormDialog } from '@/components/habits/HabitFormDialog'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Loading } from '@/components/ui/feedback'
import { MonthCalendar } from '@/components/ui/MonthCalendar'
import { MoonPhase } from '@/components/ui/MoonPhase'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatList } from '@/components/ui/StatList'
import { useApp } from '@/hooks/useApp'
import { useHabitData } from '@/hooks/useData'
import { createHabit, restoreHabit } from '@/services/habitService'
import { attempt } from '@/stores/uiStore'
import { weekStart } from '@/utils/date'
import {
  completionRate,
  dayProgress,
  habitStreaks,
  isArchived,
  litShare,
  overallStreaks,
  progressByDay,
} from '@/utils/habitStats'
import { noun, t } from '@/utils/language'

const dayUnit = (count: number) => noun(count, 'hari', 'day', 'days')

export function HabitsPage() {
  const { settings, today } = useApp()
  const data = useHabitData()
  const [adding, setAdding] = useState(false)
  if (!data) return <Loading />

  const { habits, logs } = data
  const archived = habits.filter(isArchived)
  const { current, longest } = overallStreaks(habits, logs, today, settings.successThreshold)
  const weekRate = completionRate(progressByDay(habits, logs, weekStart(today), today), today)

  return (
    <>
      <PageHeader
        title={t('Kebiasaan', 'Habits')}
        description={t(
          `Hari terhitung berhasil bila sedikitnya ${settings.successThreshold}% kebiasaan aktif selesai.`,
          `A day counts as successful when at least ${settings.successThreshold}% of active habits are done.`,
        )}
        actions={
          <Button variant="primary" onClick={() => setAdding(true)}>
            <Plus size={18} aria-hidden="true" />
            {t('Tambah kebiasaan', 'Add habit')}
          </Button>
        }
      />
      <StatList
        className="mb-8"
        items={[
          { label: t('Runtunan saat ini', 'Current streak'), value: current, unit: dayUnit(current) },
          { label: t('Runtunan terpanjang', 'Longest streak'), value: longest, unit: dayUnit(longest) },
          {
            label: t('Selesai sejak Senin', 'Done since Monday'),
            value: weekRate,
            unit: '%',
            empty: t('Belum ada catatan', 'No record yet'),
          },
        ]}
      />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card title={t('Hari ini', 'Today')}>
          <HabitChecklist
            habits={habits}
            logs={logs}
            date={today}
            detailed
            trailing={(habit) => {
              const streak = habitStreaks(habit, logs, today).current
              return (
                <Link
                  to={`/habits/${habit.id}`}
                  aria-label={t(
                    `Riwayat ${habit.name}, runtunan ${streak} hari`,
                    `History of ${habit.name}, streak of ${streak} ${dayUnit(streak)}`,
                  )}
                  className="flex min-h-11 shrink-0 items-center gap-1 rounded-control px-2 text-sm text-muted transition-colors hover:bg-raised hover:text-ink"
                >
                  <span className="numeric">{streak}</span> {dayUnit(streak)}
                  <ChevronRight size={16} aria-hidden="true" />
                </Link>
              )
            }}
          />
        </Card>
        <Card title={t('Kalender', 'Calendar')}>
          <MonthCalendar
            today={today}
            describe={(date) => {
              const day = dayProgress(habits, logs, date)
              const status = day.recorded
                ? t(`${day.completed} dari ${day.total} selesai`, `${day.completed} of ${day.total} done`)
                : t('tidak ada catatan', 'no record')
              return {
                status,
                marker: <MoonPhase value={litShare(day)} size={18} className={day.recorded ? '' : 'opacity-40'} />,
                to: `/habits/day/${date}`,
              }
            }}
          />
          <CalendarLegend />
        </Card>
      </div>

      {archived.length > 0 && (
        <details className="mt-8">
          <summary className="min-h-11 content-center font-medium">
            {t('Diarsipkan', 'Archived')} ({archived.length})
          </summary>
          <ul className="mt-2 divide-y divide-line">
            {archived.map((habit) => (
              <li key={habit.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
                <Link to={`/habits/${habit.id}`} className="min-w-0 break-words text-silver hover:text-ink hover:underline">
                  {habit.name}
                </Link>
                <Button
                  onClick={() =>
                    void attempt(restoreHabit(habit.id, today), t('Kebiasaan aktif lagi.', 'Habit is active again.'))
                  }
                >
                  {t('Aktifkan lagi', 'Reactivate')}
                </Button>
              </li>
            ))}
          </ul>
        </details>
      )}

      <HabitFormDialog
        open={adding}
        onClose={() => setAdding(false)}
        title={t('Tambah kebiasaan', 'Add habit')}
        submitLabel={t('Tambah kebiasaan', 'Add habit')}
        onSubmit={(input) => attempt(createHabit(input, today), t('Kebiasaan ditambahkan.', 'Habit added.'))}
      />
    </>
  )
}

function CalendarLegend() {
  return (
    <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
      {[
        { value: null, label: t('Tidak ada catatan', 'No record') },
        { value: 0, label: t('Dicatat, nol selesai', 'Recorded, none done') },
        { value: 0.5, label: t('Sebagian', 'Some done') },
        { value: 1, label: t('Semua selesai', 'All done') },
      ].map(({ value, label }) => (
        <li key={label} className="flex items-center gap-1.5">
          <MoonPhase value={value} size={14} />
          {label}
        </li>
      ))}
    </ul>
  )
}
