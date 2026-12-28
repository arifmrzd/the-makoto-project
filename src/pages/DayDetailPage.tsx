import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { HabitChecklist } from '@/components/habits/HabitChecklist'
import { FocusCard } from '@/components/home/FocusCard'
import { TaskList } from '@/components/journey/TaskList'
import { buttonClass } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Loading } from '@/components/ui/feedback'
import { PageHeader } from '@/components/ui/PageHeader'
import { SaveStatus } from '@/components/ui/SaveStatus'
import { useApp } from '@/hooks/useApp'
import { useAutosave } from '@/hooks/useAutosave'
import { useDailyNote, useHabitData, useJournals, useJourney } from '@/hooks/useData'
import { saveDailyNote } from '@/services/dailyNoteService'
import type { DailyNote, DateKey } from '@/types/entities'
import { addDays, formatDate, isDateKey } from '@/utils/date'
import { dayProgress } from '@/utils/habitStats'
import { journalTitle } from '@/utils/journal'
import { getProgramPosition } from '@/utils/program'
import { NotFoundPage } from './NotFoundPage'

export function DayDetailPage() {
  const { date = '' } = useParams()
  return isDateKey(date) ? <DayDetail key={date} date={date} /> : <NotFoundPage />
}

function DayDetail({ date }: { date: DateKey }) {
  const { profile, today } = useApp()
  const habitData = useHabitData()
  const journey = useJourney()
  const note = useDailyNote(date)
  const journals = useJournals()
  if (!habitData || !journey || note === undefined || !journals) return <Loading />

  const { habits, logs } = habitData
  const isFuture = date > today
  const progress = dayProgress(habits, logs, date)
  const position = getProgramPosition(profile.startDate, date)
  const week = position.status === 'active' ? journey.weeks.find(({ number }) => number === position.week) : undefined
  const tasks = journey.tasks.filter((task) => task.weekId === week?.id && task.cadence === 'daily')
  const entries = journals.filter((journal) => journal.date === date)

  return (
    <>
      <PageHeader
        title={formatDate(date, 'full')}
        description={
          isFuture
            ? 'Hari ini belum tiba. Kamu sudah bisa menulis fokusnya.'
            : progress.recorded
              ? `${progress.completed} dari ${progress.total} kebiasaan selesai.`
              : 'Belum ada catatan kebiasaan.'
        }
        back={{ to: '/habits', label: 'Kebiasaan' }}
        actions={
          <nav aria-label="Pindah hari" className="flex gap-3">
            <Link to={`/habits/day/${addDays(date, -1)}`} className={buttonClass()}>
              <ChevronLeft size={18} aria-hidden="true" />
              Sebelumnya
            </Link>
            <Link to={`/habits/day/${addDays(date, 1)}`} className={buttonClass()}>
              Berikutnya
              <ChevronRight size={18} aria-hidden="true" />
            </Link>
          </nav>
        }
      />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card title="Kebiasaan">
          <HabitChecklist habits={habits} logs={logs} date={date} disabled={isFuture} detailed />
        </Card>
        <div className="grid gap-5">
          <FocusCard date={date} stored={note} title="Fokus" />
          {week && (
            <Card title={`Tugas harian minggu ${week.number}`}>
              <TaskList tasks={tasks} date={date} disabled={isFuture} />
            </Card>
          )}
          <NoteCard date={date} stored={note} />
          <Card title="Jurnal">
            {entries.length > 0 && (
              <ul className="mb-3 flex flex-col">
                {entries.map((journal) => (
                  <li key={journal.id}>
                    <Link
                      to={`/journal/${journal.id}`}
                      className="-mx-2.5 flex min-h-11 items-center rounded-control px-2.5 break-words transition-colors hover:bg-raised"
                    >
                      {journalTitle(journal)}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {isFuture ? (
              <p className="text-sm text-muted">Jurnal bisa ditulis setelah harinya tiba.</p>
            ) : (
              <Link to={`/journal/new?template=daily&date=${date}`} className={buttonClass()}>
                <Plus size={18} aria-hidden="true" />
                Tulis refleksi untuk tanggal ini
              </Link>
            )}
          </Card>
        </div>
      </div>
    </>
  )
}

function NoteCard({ date, stored }: { date: DateKey; stored: DailyNote | null }) {
  const [note, setNote] = useState(stored?.note ?? '')
  const { status } = useAutosave(note, (value, closing) =>
    saveDailyNote(date, { note: value }, closing ? stored : undefined),
  )
  return (
    <Card title="Catatan singkat">
      <textarea
        aria-label="Catatan singkat"
        className="control min-h-24 field-sizing-content"
        placeholder="Hal kecil yang ingin kamu ingat dari hari ini"
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      <div className="mt-2">
        <SaveStatus status={status} />
      </div>
    </Card>
  )
}
