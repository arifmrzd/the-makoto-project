import { useState } from 'react'
import { Link } from 'react-router'
import { JournalFilters } from '@/components/journal/JournalFilters'
import { JournalList } from '@/components/journal/JournalList'
import { Button, buttonClass } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState, Loading } from '@/components/ui/feedback'
import { MonthCalendar } from '@/components/ui/MonthCalendar'
import { MoonPhase } from '@/components/ui/MoonPhase'
import { PageHeader } from '@/components/ui/PageHeader'
import { useApp } from '@/hooks/useApp'
import { useJournals } from '@/hooks/useData'
import { useJournalFilter } from '@/stores/journalFilterStore'
import type { DateKey, Journal } from '@/types/entities'
import { filterJournals } from '@/utils/journal'

export function JournalPage() {
  const journals = useJournals()
  if (!journals) return <Loading />
  return (
    <>
      <PageHeader
        title="Jurnal"
        description="Hanya tersimpan di perangkat ini."
        actions={
          <>
            <Link to="/journal/new?template=daily" className={buttonClass('primary')}>
              Tulis refleksi harian
            </Link>
            <Link to="/journal/new?template=free" className={buttonClass()}>
              Tulis bebas
            </Link>
          </>
        }
      />
      {journals.length === 0 ? (
        <EmptyState title="Belum ada jurnal">
          Refleksi harian berisi enam pertanyaan singkat. Kalau tidak butuh pertanyaan, pilih tulis bebas. Semua
          tersimpan sendiri saat kamu mengetik.
        </EmptyState>
      ) : (
        <JournalHistory journals={journals} />
      )}
    </>
  )
}

function JournalHistory({ journals }: { journals: Journal[] }) {
  const { filter, clearFilter } = useJournalFilter()
  const [calendarOpen, setCalendarOpen] = useState(false)
  const found = filterJournals(journals, filter)
  const filtered = Object.values(filter).some(Boolean)

  return (
    <div className="grid items-start gap-x-12 gap-y-4 lg:grid-cols-[1fr_minmax(0,22rem)] lg:grid-rows-[auto_1fr]">
      <JournalFilters journals={journals} />
      <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <Button
          className="lg:hidden"
          aria-expanded={calendarOpen}
          aria-controls="journal-calendar"
          onClick={() => setCalendarOpen(!calendarOpen)}
        >
          {calendarOpen ? 'Tutup kalender' : 'Buka kalender'}
        </Button>
        <div id="journal-calendar" className={`max-lg:mt-4 ${calendarOpen ? '' : 'max-lg:hidden'}`}>
          <JournalCalendar journals={journals} />
        </div>
      </div>
      <div className="min-w-0">
        <div className="mb-2 flex min-h-11 flex-wrap items-center justify-between gap-x-4">
          <p role="status" className="text-sm text-muted">
            {filtered ? `${found.length} dari ${journals.length} jurnal cocok` : `${journals.length} jurnal`}
          </p>
          {filtered && (
            <Button variant="ghost" onClick={clearFilter}>
              Hapus saringan
            </Button>
          )}
        </div>
        {found.length === 0 ? (
          <EmptyState title="Tidak ada yang cocok">
            Coba kata lain yang lebih pendek, atau hapus saringan untuk melihat semua jurnal.
          </EmptyState>
        ) : (
          <JournalList journals={found} />
        )}
      </div>
    </div>
  )
}

function JournalCalendar({ journals }: { journals: Journal[] }) {
  const { today } = useApp()
  const { filter, setFilter } = useJournalFilter()
  const perDay = new Map<DateKey, number>()
  for (const { date } of journals) perDay.set(date, (perDay.get(date) ?? 0) + 1)

  return (
    <Card title="Kalender">
      <MonthCalendar
        today={today}
        describe={(date) => {
          const count = perDay.get(date)
          if (!count) return { status: 'tidak ada jurnal', marker: <span className="size-4.5" /> }
          const selected = filter.from === date && filter.to === date
          return {
            status: `${count} jurnal`,
            marker: <MoonPhase value={1} size={18} />,
            selected,
            onSelect: () => setFilter(selected ? { from: '', to: '' } : { from: date, to: date }),
          }
        }}
      />
      <p className="mt-3 text-sm text-muted">Bulan penuh menandai hari yang punya jurnal. Pilih untuk menyaring.</p>
    </Card>
  )
}
