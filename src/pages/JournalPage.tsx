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
import { noun, t } from '@/utils/language'

const countEntries = (count: number) => `${count} ${noun(count, 'jurnal', 'entry', 'entries')}`

export function JournalPage() {
  const journals = useJournals()
  if (!journals) return <Loading />
  return (
    <>
      <PageHeader
        title={t('Jurnal', 'Journal')}
        description={t('Hanya tersimpan di perangkat ini.', 'Stored only on this device.')}
        actions={
          <>
            <Link to="/journal/new?template=daily" className={buttonClass('primary')}>
              {t('Tulis refleksi harian', 'Write a daily reflection')}
            </Link>
            <Link to="/journal/new?template=free" className={buttonClass()}>
              {t('Tulis bebas', 'Write freely')}
            </Link>
          </>
        }
      />
      {journals.length === 0 ? (
        <EmptyState title={t('Belum ada jurnal', 'No journal entries yet')}>
          {t(
            'Refleksi harian berisi enam pertanyaan singkat. Kalau tidak butuh pertanyaan, pilih tulis bebas. Semua tersimpan sendiri saat kamu mengetik.',
            'A daily reflection has six short questions. If you do not need questions, choose Write freely. Everything is saved automatically as you type.',
          )}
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
          {calendarOpen ? t('Tutup kalender', 'Close calendar') : t('Buka kalender', 'Open calendar')}
        </Button>
        <div id="journal-calendar" className={`max-lg:mt-4 ${calendarOpen ? '' : 'max-lg:hidden'}`}>
          <JournalCalendar journals={journals} />
        </div>
      </div>
      <div className="min-w-0">
        <div className="mb-2 flex min-h-11 flex-wrap items-center justify-between gap-x-4">
          <p role="status" className="text-sm text-muted">
            {filtered
              ? t(
                  `${found.length} dari ${journals.length} jurnal cocok`,
                  `Matching entries: ${found.length} of ${journals.length}`,
                )
              : countEntries(journals.length)}
          </p>
          {filtered && (
            <Button variant="ghost" onClick={clearFilter}>
              {t('Hapus saringan', 'Clear filters')}
            </Button>
          )}
        </div>
        {found.length === 0 ? (
          <EmptyState title={t('Tidak ada yang cocok', 'Nothing matches')}>
            {t(
              'Coba kata lain yang lebih pendek, atau hapus saringan untuk melihat semua jurnal.',
              'Try a shorter word, or clear the filters to see all entries.',
            )}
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
    <Card title={t('Kalender', 'Calendar')}>
      <MonthCalendar
        today={today}
        describe={(date) => {
          const count = perDay.get(date)
          if (!count) return { status: t('tidak ada jurnal', 'no entries'), marker: <span className="size-4.5" /> }
          const selected = filter.from === date && filter.to === date
          return {
            status: countEntries(count),
            marker: <MoonPhase value={1} size={18} />,
            selected,
            onSelect: () => setFilter(selected ? { from: '', to: '' } : { from: date, to: date }),
          }
        }}
      />
      <p className="mt-3 text-sm text-muted">
        {t(
          'Bulan penuh menandai hari yang punya jurnal. Pilih untuk menyaring.',
          'A full moon marks a day with an entry. Choose one to filter.',
        )}
      </p>
    </Card>
  )
}
