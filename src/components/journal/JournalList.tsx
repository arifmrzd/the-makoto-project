import { Link } from 'react-router'
import { MOOD_LABELS } from '@/constants/journal'
import type { Journal } from '@/types/entities'
import { formatDate } from '@/utils/date'
import { journalExcerpt, journalTitle } from '@/utils/journal'

/** Expects the journals sorted by date, newest first. */
export function JournalList({ journals }: { journals: Journal[] }) {
  const months = Map.groupBy(journals, ({ date }) => date.slice(0, 7))
  return (
    <div className="flex flex-col gap-10">
      {[...months].map(([month, entries]) => (
        <section key={month} aria-labelledby={`month-${month}`}>
          <h2 id={`month-${month}`} className="mb-2 text-lg">
            {formatDate(`${month}-01`, 'month')}
          </h2>
          <ul className="divide-y divide-line">
            {entries.map((journal) => (
              <li key={journal.id}>
                <JournalRow journal={journal} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function JournalRow({ journal }: { journal: Journal }) {
  const details = [journal.mood && MOOD_LABELS[journal.mood], ...journal.tags].filter(Boolean)
  return (
    <Link
      to={`/journal/${journal.id}`}
      className="-mx-3 grid grid-cols-[2.75rem_1fr] gap-3 rounded-control px-3 py-4 transition-colors hover:bg-surface"
    >
      <span className="text-center">
        <span className="numeric block text-xl leading-snug">{Number(journal.date.slice(8))}</span>
        <span className="block text-xs text-muted">{formatDate(journal.date, 'weekday')}</span>
      </span>
      <span className="min-w-0">
        <span className="block font-medium break-words">{journalTitle(journal)}</span>
        <span className="mt-1 line-clamp-2 text-sm break-words text-silver">{journalExcerpt(journal)}</span>
        {details.length > 0 && <span className="mt-2 block text-sm break-words text-muted">{details.join(', ')}</span>}
      </span>
    </Link>
  )
}
