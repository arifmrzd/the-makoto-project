import { useState } from 'react'
import { useParams } from 'react-router'
import { HabitFormDialog } from '@/components/habits/HabitFormDialog'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/Dialog'
import { Loading } from '@/components/ui/feedback'
import { MonthCalendar } from '@/components/ui/MonthCalendar'
import { MoonPhase } from '@/components/ui/MoonPhase'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatList } from '@/components/ui/StatList'
import { useApp } from '@/hooks/useApp'
import { useHabitData } from '@/hooks/useData'
import { archiveHabit, restoreHabit, updateHabit } from '@/services/habitService'
import { attempt } from '@/stores/uiStore'
import { formatDate } from '@/utils/date'
import { habitStreaks, isActiveOn, isArchived } from '@/utils/habitStats'
import { NotFoundPage } from './NotFoundPage'

export function HabitDetailPage() {
  const { habitId } = useParams()
  const { today } = useApp()
  const data = useHabitData()
  const [dialog, setDialog] = useState<'edit' | 'archive' | null>(null)
  if (!data) return <Loading />

  const habit = data.habits.find(({ id }) => id === habitId)
  if (!habit) return <NotFoundPage />

  const logs = data.logs.filter((log) => log.habitId === habit.id)
  const recorded = new Map(logs.map(({ date, completed }) => [date, completed]))
  const archived = isArchived(habit)
  const { current, longest } = habitStreaks(habit, logs, today)
  const close = () => setDialog(null)

  const describe = (date: string) => {
    const completed = recorded.get(date)
    if (!isActiveOn(habit, date) || date > today) return { status: 'tidak aktif', marker: <span className="size-4.5" /> }
    return {
      status: completed ? 'selesai' : completed === false ? 'tidak selesai' : 'tidak ada catatan',
      marker: <MoonPhase value={completed === undefined ? null : Number(completed)} size={18} />,
      to: `/habits/day/${date}`,
    }
  }

  return (
    <>
      <PageHeader
        title={habit.name}
        description={habit.description}
        back={{ to: '/habits', label: 'Kebiasaan' }}
        actions={
          <>
            <Button onClick={() => setDialog('edit')}>Ubah</Button>
            {archived ? (
              <Button onClick={() => void attempt(restoreHabit(habit.id, today), 'Kebiasaan aktif lagi.')}>
                Aktifkan lagi
              </Button>
            ) : (
              <Button onClick={() => setDialog('archive')}>Arsipkan</Button>
            )}
          </>
        }
      />
      <StatList
        className="mb-8"
        items={[
          { label: 'Runtunan saat ini', value: current, unit: 'hari' },
          { label: 'Runtunan terpanjang', value: longest, unit: 'hari' },
          { label: 'Total selesai', value: logs.filter(({ completed }) => completed).length, unit: 'kali' },
        ]}
      />
      <Card title="Riwayat" className="max-w-xl">
        <MonthCalendar today={today} describe={describe} />
        <p className="mt-4 text-sm text-muted">
          {archived ? 'Diarsipkan. Riwayat tetap tersimpan.' : `Aktif sejak ${formatDate(habit.activePeriods.at(-1)!.from, 'long')}.`}
        </p>
      </Card>

      <HabitFormDialog
        open={dialog === 'edit'}
        onClose={close}
        title="Ubah kebiasaan"
        submitLabel="Simpan perubahan"
        initial={habit}
        onSubmit={(input) => attempt(updateHabit(habit.id, input), 'Perubahan disimpan.')}
      />
      <ConfirmDialog
        open={dialog === 'archive'}
        onClose={close}
        title="Arsipkan kebiasaan ini?"
        confirmLabel="Arsipkan"
        onConfirm={() => {
          close()
          void attempt(archiveHabit(habit.id, today), 'Kebiasaan diarsipkan.')
        }}
      >
        Kebiasaan ini berhenti muncul di checklist. Riwayat dan runtunan yang sudah ada tidak berubah, dan kamu bisa
        mengaktifkannya lagi kapan saja.
      </ConfirmDialog>
    </>
  )
}
