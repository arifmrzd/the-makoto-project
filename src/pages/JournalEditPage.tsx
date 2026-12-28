import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/Button'
import { ChoiceGroup } from '@/components/ui/ChoiceGroup'
import { Field } from '@/components/ui/Field'
import { Loading } from '@/components/ui/feedback'
import { PageHeader } from '@/components/ui/PageHeader'
import { SaveStatus } from '@/components/ui/SaveStatus'
import { MOOD_LABELS, TEMPLATE_LABELS, TEMPLATE_QUESTIONS } from '@/constants/journal'
import { useApp } from '@/hooks/useApp'
import { useAutosave } from '@/hooks/useAutosave'
import { useJournal } from '@/hooks/useData'
import { type JournalDraft, saveJournal, saveOrDiscard } from '@/services/journalService'
import { type DateKey, JOURNAL_TEMPLATES, journalSchema, MOODS } from '@/types/entities'
import { isDateKey, timestamp } from '@/utils/date'
import { isBlank, parseTags } from '@/utils/journal'
import { t } from '@/utils/language'
import { NotFoundPage } from './NotFoundPage'

const MOOD_OPTIONS = [
  { value: null, label: t('Tidak diisi', 'Not set') },
  ...MOODS.map((mood) => ({ value: mood, label: MOOD_LABELS[mood] })),
]

/** Opens an existing entry, or a new one when nothing is stored under the id yet. */
export function JournalEditPage() {
  const { journalId = '' } = useParams()
  const [params] = useSearchParams()
  const { today } = useApp()
  const journal = useJournal(journalId)
  if (!journalSchema.shape.id.safeParse(journalId).success) return <NotFoundPage />
  if (journal === undefined) return <Loading />

  const date = params.get('date') ?? ''
  const template = JOURNAL_TEMPLATES.find((name) => name === params.get('template')) ?? 'free'
  const initial: JournalDraft = journal ?? {
    date: isDateKey(date) && date <= today ? date : today,
    template,
    title: '',
    content: '',
    answers: {},
    mood: null,
    tags: [],
    createdAt: timestamp(),
  }
  return <Editor key={journalId} id={journalId} exists={journal !== null} initial={initial} />
}

function Editor({ id, exists, initial }: { id: string; exists: boolean; initial: JournalDraft }) {
  const navigate = useNavigate()
  const { today } = useApp()
  const [isNew] = useState(!exists)
  const [draft, setDraft] = useState(initial)
  const [dateText, setDateText] = useState<string>(initial.date)
  const [tagText, setTagText] = useState(initial.tags.join(', '))
  const { status, flush } = useAutosave(draft, (value) => (isNew ? saveOrDiscard : saveJournal)(id, value))

  const update = (patch: Partial<JournalDraft>) => setDraft((current) => ({ ...current, ...patch }))
  const validDate = (text: string): text is DateKey => isDateKey(text) && text <= today

  const finish = async () => {
    if (!(await flush())) return
    await navigate(isNew && isBlank(draft) ? '/journal' : `/journal/${id}`, { replace: true })
  }

  return (
    <>
      <PageHeader title={TEMPLATE_LABELS[draft.template]} back={{ to: '/journal', label: t('Jurnal', 'Journal') }} />
      <div className="flex max-w-prose flex-col gap-7">
        <div className="grid gap-5 sm:grid-cols-[1fr_12rem]">
          <Field label={t('Judul (opsional)', 'Title (optional)')}>
            {(control) => (
              <input
                {...control}
                className="control"
                maxLength={120}
                value={draft.title}
                onChange={(event) => update({ title: event.target.value })}
              />
            )}
          </Field>
          <Field
            label={t('Tanggal', 'Date')}
            error={
              validDate(dateText)
                ? undefined
                : t('Pakai hari ini atau hari yang sudah lewat.', 'Use today or a day in the past.')
            }
          >
            {(control) => (
              <input
                {...control}
                type="date"
                className="control"
                max={today}
                value={dateText}
                onChange={(event) => {
                  const text = event.target.value
                  setDateText(text)
                  if (validDate(text)) update({ date: text })
                }}
              />
            )}
          </Field>
        </div>

        {draft.template === 'free' ? (
          <Field label={t('Isi', 'Text')}>
            {(control) => (
              <textarea
                {...control}
                className="control min-h-72 field-sizing-content"
                value={draft.content}
                onChange={(event) => update({ content: event.target.value })}
              />
            )}
          </Field>
        ) : (
          TEMPLATE_QUESTIONS[draft.template].map(({ key, question }) => (
            <Field key={key} label={question}>
              {(control) => (
                <textarea
                  {...control}
                  className="control min-h-24 field-sizing-content"
                  value={draft.answers[key] ?? ''}
                  onChange={(event) => update({ answers: { ...draft.answers, [key]: event.target.value } })}
                />
              )}
            </Field>
          ))
        )}

        <ChoiceGroup
          legend={t('Suasana hati', 'Mood')}
          name="mood"
          options={MOOD_OPTIONS}
          value={draft.mood}
          onChange={(mood) => update({ mood })}
        />
        <Field
          label={t('Tag (opsional)', 'Tags (optional)')}
          hint={t(
            'Pisahkan dengan koma, misalnya: kerja, keluarga.',
            'Separate them with commas, for example: work, family.',
          )}
        >
          {(control) => (
            <input
              {...control}
              className="control"
              autoCapitalize="none"
              value={tagText}
              onChange={(event) => {
                setTagText(event.target.value)
                update({ tags: parseTags(event.target.value) })
              }}
            />
          )}
        </Field>
      </div>
      <div className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom))] mt-6 flex max-w-prose items-center justify-between gap-4 bg-canvas py-3 md:bottom-0">
        <SaveStatus status={status} />
        <Button variant="primary" onClick={() => void finish()}>
          {t('Selesai', 'Done')}
        </Button>
      </div>
    </>
  )
}
