import { Link } from 'react-router'
import { linkClass } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/feedback'
import { MOOD_LABELS } from '@/constants/journal'
import type { Journal } from '@/types/entities'
import { formatDate } from '@/utils/date'
import { journalExcerpt, journalTitle } from '@/utils/journal'
import { t } from '@/utils/language'

export function RecentJournalCard({ journal, className }: { journal?: Journal; className?: string }) {
  const title = t('Jurnal terakhir', 'Latest journal entry')
  if (!journal) {
    return (
      <Card title={title} className={className}>
        <EmptyState
          title={t('Belum ada jurnal', 'No journal entries yet')}
          action={
            <Link to="/journal/new?template=daily" className={linkClass}>
              {t('Tulis refleksi pertama', 'Write your first reflection')}
            </Link>
          }
        >
          {t(
            'Enam pertanyaan singkat, kira-kira lima menit sebelum tidur.',
            'Six short questions, about five minutes before sleep.',
          )}
        </EmptyState>
      </Card>
    )
  }
  return (
    <Card title={title} className={className}>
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
