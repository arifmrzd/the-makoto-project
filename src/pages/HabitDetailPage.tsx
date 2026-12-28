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
import { noun, t } from '@/utils/language'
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
  const timesDone = logs.filter(({ completed }) => completed).length
  const close = () => setDialog(null)

  const describe = (date: string) => {
    const completed = recorded.get(date)
    if (!isActiveOn(habit, date) || date > today) {
      return { status: t('tidak aktif', 'not active'), marker: <span className="size-4.5" /> }
    }
    return {
      status: completed
        ? t('selesai', 'done')
        : completed === false
          ? t('tidak selesai', 'not done')
          : t('tidak ada catatan', 'no record'),
      marker: <MoonPhase value={completed === undefined ? null : Number(completed)} size={18} />,
      to: `/habits/day/${date}`,
    }
  }

  return (
    <>
      <PageHeader
        title={habit.name}
        description={habit.description}
        back={{ to: '/habits', label: t('Kebiasaan', 'Habits') }}
        actions={
          <>
            <Button onClick={() => setDialog('edit')}>{t('Ubah', 'Edit')}</Button>
            {archived ? (
              <Button
                onClick={() =>
                  void attempt(restoreHabit(habit.id, today), t('Kebiasaan aktif lagi.', 'Habit is active again.'))
                }
              >
                {t('Aktifkan lagi', 'Reactivate')}
              </Button>
            ) : (
              <Button onClick={() => setDialog('archive')}>{t('Arsipkan', 'Archive')}</Button>
            )}
          </>
        }
      />
      <StatList
        className="mb-8"
        items={[
          {
            label: t('Runtunan saat ini', 'Current streak'),
            value: current,
            unit: noun(current, 'hari', 'day', 'days'),
          },
          {
            label: t('Runtunan terpanjang', 'Longest streak'),
            value: longest,
            unit: noun(longest, 'hari', 'day', 'days'),
          },
          {
            label: t('Total selesai', 'Total done'),
            value: timesDone,
            unit: noun(timesDone, 'kali', 'time', 'times'),
          },
        ]}
      />
      <Card title={t('Riwayat', 'History')} className="max-w-xl">
        <MonthCalendar today={today} describe={describe} />
        <p className="mt-4 text-sm text-muted">
          {archived
            ? t('Diarsipkan. Riwayat tetap tersimpan.', 'Archived. The history is kept.')
            : `${t('Aktif sejak', 'Active since')} ${formatDate(habit.activePeriods.at(-1)!.from, 'long')}.`}
        </p>
      </Card>

      <HabitFormDialog
        open={dialog === 'edit'}
        onClose={close}
        title={t('Ubah kebiasaan', 'Edit habit')}
        submitLabel={t('Simpan perubahan', 'Save changes')}
        initial={habit}
        onSubmit={(input) => attempt(updateHabit(habit.id, input), t('Perubahan disimpan.', 'Changes saved.'))}
      />
      <ConfirmDialog
        open={dialog === 'archive'}
        onClose={close}
        title={t('Arsipkan kebiasaan ini?', 'Archive this habit?')}
        confirmLabel={t('Arsipkan', 'Archive')}
        onConfirm={() => {
          close()
          void attempt(archiveHabit(habit.id, today), t('Kebiasaan diarsipkan.', 'Habit archived.'))
        }}
      >
        {t(
          'Kebiasaan ini berhenti muncul di checklist. Riwayat dan runtunan yang sudah ada tidak berubah, dan kamu bisa mengaktifkannya lagi kapan saja.',
          'This habit stops appearing in the checklist. Its history and streaks so far do not change, and you can reactivate it at any time.',
        )}
      </ConfirmDialog>
    </>
  )
}
