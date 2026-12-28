import { Field } from '@/components/ui/Field'
import { MOOD_LABELS } from '@/constants/journal'
import { useJournalFilter } from '@/stores/journalFilterStore'
import { type Journal, type Mood, MOODS } from '@/types/entities'

export function JournalFilters({ journals }: { journals: Journal[] }) {
  const { filter, setFilter } = useJournalFilter()
  const tags = [...new Set(journals.flatMap((journal) => journal.tags))].sort((a, b) => a.localeCompare(b, 'id'))
  const active = [filter.mood, filter.tag, filter.from, filter.to].filter(Boolean).length

  return (
    <div role="search" className="flex flex-col gap-2">
      <Field label="Cari jurnal">
        {(control) => (
          <input
            {...control}
            type="search"
            className="control"
            placeholder="Kata di judul, isi, atau tag"
            value={filter.query ?? ''}
            onChange={(event) => setFilter({ query: event.target.value })}
          />
        )}
      </Field>
      <details>
        <summary className="min-h-11 content-center text-sm text-silver hover:text-ink">
          Saring menurut suasana hati, tag, atau tanggal{active > 0 && ` (${active} aktif)`}
        </summary>
        <div className="mt-2 grid gap-4 sm:grid-cols-2">
          <Field label="Suasana hati">
            {(control) => (
              <select
                {...control}
                className="control"
                value={filter.mood ?? ''}
                onChange={(event) => setFilter({ mood: event.target.value as Mood | '' })}
              >
                <option value="">Semua</option>
                {MOODS.map((mood) => (
                  <option key={mood} value={mood}>
                    {MOOD_LABELS[mood]}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Tag" hint={tags.length === 0 ? 'Belum ada jurnal yang memakai tag.' : undefined}>
            {(control) => (
              <select
                {...control}
                className="control"
                disabled={tags.length === 0}
                value={filter.tag ?? ''}
                onChange={(event) => setFilter({ tag: event.target.value })}
              >
                <option value="">Semua</option>
                {tags.map((tag) => (
                  <option key={tag}>{tag}</option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Dari tanggal">
            {(control) => (
              <input
                {...control}
                type="date"
                className="control"
                value={filter.from ?? ''}
                onChange={(event) => setFilter({ from: event.target.value })}
              />
            )}
          </Field>
          <Field label="Sampai tanggal">
            {(control) => (
              <input
                {...control}
                type="date"
                className="control"
                value={filter.to ?? ''}
                onChange={(event) => setFilter({ to: event.target.value })}
              />
            )}
          </Field>
        </div>
      </details>
    </div>
  )
}
