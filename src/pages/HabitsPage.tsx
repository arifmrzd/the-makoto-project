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
        title="Kebiasaan"
        description={`Hari terhitung berhasil bila sedikitnya ${settings.successThreshold}% kebiasaan aktif selesai.`}
        actions={
          <Button variant="primary" onClick={() => setAdding(true)}>
            <Plus size={18} aria-hidden="true" />
            Tambah kebiasaan
          </Button>
        }
      />
      <StatList
        className="mb-8"
        items={[
          { label: 'Runtunan saat ini', value: current, unit: 'hari' },
          { label: 'Runtunan terpanjang', value: longest, unit: 'hari' },
          { label: 'Selesai sejak Senin', value: weekRate, unit: '%', empty: 'Belum ada catatan' },
        ]}
      />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card title="Hari ini">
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
                  aria-label={`Riwayat ${habit.name}, runtunan ${streak} hari`}
                  className="flex min-h-11 shrink-0 items-center gap-1 rounded-control px-2 text-sm text-muted transition-colors hover:bg-raised hover:text-ink"
                >
                  <span className="numeric">{streak}</span> hari
                  <ChevronRight size={16} aria-hidden="true" />
                </Link>
              )
            }}
          />
        </Card>
        <Card title="Kalender">
          <MonthCalendar
            today={today}
            describe={(date) => {
              const day = dayProgress(habits, logs, date)
              const status = day.recorded ? `${day.completed} dari ${day.total} selesai` : 'tidak ada catatan'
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
          <summary className="min-h-11 content-center font-medium">Diarsipkan ({archived.length})</summary>
          <ul className="mt-2 divide-y divide-line">
            {archived.map((habit) => (
              <li key={habit.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
                <Link to={`/habits/${habit.id}`} className="min-w-0 break-words text-silver hover:text-ink hover:underline">
                  {habit.name}
                </Link>
                <Button onClick={() => void attempt(restoreHabit(habit.id, today), 'Kebiasaan aktif lagi.')}>
                  Aktifkan lagi
                </Button>
              </li>
            ))}
          </ul>
        </details>
      )}

      <HabitFormDialog
        open={adding}
        onClose={() => setAdding(false)}
        title="Tambah kebiasaan"
        submitLabel="Tambah kebiasaan"
        onSubmit={(input) => attempt(createHabit(input, today), 'Kebiasaan ditambahkan.')}
      />
    </>
  )
}

function CalendarLegend() {
  return (
    <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
      {[
        { value: null, label: 'Tidak ada catatan' },
        { value: 0, label: 'Dicatat, nol selesai' },
        { value: 0.5, label: 'Sebagian' },
        { value: 1, label: 'Semua selesai' },
      ].map(({ value, label }) => (
        <li key={label} className="flex items-center gap-1.5">
          <MoonPhase value={value} size={14} />
          {label}
        </li>
      ))}
    </ul>
  )
}
