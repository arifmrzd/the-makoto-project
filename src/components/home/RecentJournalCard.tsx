import { Link } from 'react-router'
import { linkClass } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/feedback'
import { MOOD_LABELS } from '@/constants/journal'
import type { Journal } from '@/types/entities'
import { formatDate } from '@/utils/date'
import { journalExcerpt, journalTitle } from '@/utils/journal'

export function RecentJournalCard({ journal, className }: { journal?: Journal; className?: string }) {
  if (!journal) {
    return (
      <Card title="Jurnal terakhir" className={className}>
        <EmptyState
          title="Belum ada jurnal"
          action={
            <Link to="/journal/new?template=daily" className={linkClass}>
              Tulis refleksi pertama
            </Link>
          }
        >
          Enam pertanyaan singkat, kira-kira lima menit sebelum tidur.
        </EmptyState>
      </Card>
    )
  }
  return (
    <Card title="Jurnal terakhir" className={className}>
      <Link to={`/journal/${journal.id}`} className="-m-2.5 block rounded-control p-2.5 transition-colors hover:bg-raised">
        <p className="font-medium break-words">{journalTitle(journal)}</p>
        <p className="mt-1 line-clamp-3 text-sm break-words text-silver">{journalExcerpt(journal)}</p>
        <p className="mt-3 text-sm text-muted">
          {formatDate(journal.date, 'long')}
          {journal.mood && `, ${MOOD_LABELS[journal.mood].toLowerCase()}`}
        </p>
      </Link>
    </Card>
  )
}
