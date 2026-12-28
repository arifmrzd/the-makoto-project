import { Field } from '@/components/ui/Field'
import { MOOD_LABELS } from '@/constants/journal'
import { useJournalFilter } from '@/stores/journalFilterStore'
import { type Journal, type Mood, MOODS } from '@/types/entities'
import { language, t } from '@/utils/language'

export function JournalFilters({ journals }: { journals: Journal[] }) {
  const { filter, setFilter } = useJournalFilter()
  const tags = [...new Set(journals.flatMap((journal) => journal.tags))].sort((a, b) => a.localeCompare(b, language))
  const active = [filter.mood, filter.tag, filter.from, filter.to].filter(Boolean).length

  return (
    <div role="search" className="flex flex-col gap-2">
      <Field label={t('Cari jurnal', 'Search the journal')}>
        {(control) => (
          <input
            {...control}
            type="search"
            className="control"
            placeholder={t('Kata di judul, isi, atau tag', 'Words in the title, text, or tags')}
            value={filter.query ?? ''}
            onChange={(event) => setFilter({ query: event.target.value })}
          />
        )}
      </Field>
      <details>
        <summary className="min-h-11 content-center text-sm text-silver hover:text-ink">
          {t('Saring menurut suasana hati, tag, atau tanggal', 'Filter by mood, tag, or date')}
          {active > 0 && ` (${active} ${t('aktif', 'active')})`}
        </summary>
        <div className="mt-2 grid gap-4 sm:grid-cols-2">
          <Field label={t('Suasana hati', 'Mood')}>
            {(control) => (
              <select
                {...control}
                className="control"
                value={filter.mood ?? ''}
                onChange={(event) => setFilter({ mood: event.target.value as Mood | '' })}
              >
                <option value="">{t('Semua', 'All')}</option>
                {MOODS.map((mood) => (
                  <option key={mood} value={mood}>
                    {MOOD_LABELS[mood]}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field
            label="Tag"
            hint={
              tags.length === 0
                ? t('Belum ada jurnal yang memakai tag.', 'No journal entry has a tag yet.')
                : undefined
            }
          >
            {(control) => (
              <select
                {...control}
                className="control"
                disabled={tags.length === 0}
                value={filter.tag ?? ''}
                onChange={(event) => setFilter({ tag: event.target.value })}
              >
                <option value="">{t('Semua', 'All')}</option>
                {tags.map((tag) => (
                  <option key={tag}>{tag}</option>
                ))}
              </select>
            )}
          </Field>
          <Field label={t('Dari tanggal', 'From date')}>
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
          <Field label={t('Sampai tanggal', 'To date')}>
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
