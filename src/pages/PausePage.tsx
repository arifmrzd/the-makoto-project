import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Field } from '@/components/ui/Field'
import { Loading } from '@/components/ui/feedback'
import { MoonPhase } from '@/components/ui/MoonPhase'
import { PageHeader } from '@/components/ui/PageHeader'
import { SaveStatus } from '@/components/ui/SaveStatus'
import { TEMPLATE_QUESTIONS } from '@/constants/journal'
import { PAUSE_SCENARIOS, PAUSE_STEPS } from '@/constants/pause'
import { useApp } from '@/hooks/useApp'
import { useAutosave } from '@/hooks/useAutosave'
import { useJournals } from '@/hooks/useData'
import { saveOrDiscard } from '@/services/journalService'
import type { Journal } from '@/types/entities'
import { formatDate, timestamp } from '@/utils/date'
import { newId } from '@/utils/id'
import { journalTitle } from '@/utils/journal'
import { language, t } from '@/utils/language'

export function PausePage() {
  const journals = useJournals()
  const [noteId] = useState(newId)
  if (!journals) return <Loading />
  const pastNotes = journals.filter(({ id, template }) => template === 'pause' && id !== noteId)

  return (
    <>
      <PageHeader
        title="P.A.U.S.E"
        description={t(
          'Lima langkah untuk merespons dengan sadar saat emosi sedang kuat. Semua emosi boleh hadir. Yang kamu latih adalah caramu menanggapinya.',
          'Five steps for responding consciously when emotions are strong. Every emotion is allowed to be there. What you practice is how you respond to it.',
        )}
        back={{ to: '/profile', label: t('Profil', 'Profile') }}
      />
      <PauseGuide noteId={noteId} />
      {pastNotes.length > 0 && <PastNotes notes={pastNotes} />}
    </>
  )
}

function PauseGuide({ noteId }: { noteId: string }) {
  const { today } = useApp()
  const navigate = useNavigate()
  const heading = useRef<HTMLHeadingElement>(null)
  const [started] = useState(() => ({ date: today, createdAt: timestamp() }))
  const [index, setIndex] = useState(0)
  const [scenarioId, setScenarioId] = useState(PAUSE_SCENARIOS[0]!.id)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const { status, flush } = useAutosave(answers, (value) =>
    saveOrDiscard(noteId, {
      ...started,
      template: 'pause',
      title: '',
      content: '',
      answers: value,
      mood: null,
      tags: [],
    }),
  )

  const step = PAUSE_STEPS[index]!
  const next = PAUSE_STEPS[index + 1]
  const scenario = PAUSE_SCENARIOS.find(({ id }) => id === scenarioId)!
  const isWritten = (key: string) => Boolean(answers[key]?.trim())
  const hasNotes = PAUSE_STEPS.some(({ key }) => isWritten(key))

  const goTo = (target: number) => {
    setIndex(target)
    heading.current?.focus()
  }
  const finish = async () => {
    if (await flush()) await navigate(`/journal/${noteId}`)
  }

  return (
    <section aria-label={t('Panduan lima langkah', 'Five-step guide')}>
      <ol className="mb-10 grid max-w-xl grid-cols-5">
        {PAUSE_STEPS.map(({ key, letter, title }, position) => (
          <li key={key}>
            <button
              type="button"
              aria-current={position === index ? 'step' : undefined}
              aria-label={`${letter}, ${t('langkah', 'step')} ${position + 1}: ${title}${isWritten(key) ? t(', sudah ditulis', ', written') : ''}`}
              onClick={() => goTo(position)}
              className={`flex w-full flex-col items-center gap-3 rounded-control py-3 font-display text-5xl font-semibold transition-colors sm:text-7xl ${
                position === index ? 'text-ink' : 'text-line-strong hover:text-silver'
              }`}
            >
              {letter}
              <MoonPhase value={isWritten(key) ? 1 : 0} size={14} />
            </button>
          </li>
        ))}
      </ol>

      <div className="grid items-start gap-x-12 gap-y-8 lg:grid-cols-2">
        <div>
          <h2 ref={heading} tabIndex={-1} className="scroll-mt-6 text-2xl outline-none sm:text-3xl">
            {step.title}
          </h2>
          {language === 'id' && (
            <p className="mt-1 text-sm text-muted" lang="en">
              {step.term}
            </p>
          )}
          <p className="mt-4 max-w-prose text-lg">{step.summary}</p>
          <p className="mt-3 max-w-prose text-silver">{step.detail}</p>
          <div className="mt-8 max-w-prose border-t border-line pt-6">
            <Field label={t('Contoh situasi', 'Example situation')}>
              {(control) => (
                <select
                  {...control}
                  className="control"
                  value={scenarioId}
                  onChange={(event) => setScenarioId(event.target.value)}
                >
                  {PAUSE_SCENARIOS.map(({ id, title }) => (
                    <option key={id} value={id}>
                      {title}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <p className="mt-4 text-silver">{scenario.examples[step.key]}</p>
          </div>
        </div>

        <Card title={t('Pengalamanmu', 'Your experience')}>
          <Field key={step.key} label={TEMPLATE_QUESTIONS.pause[index]!.question}>
            {(control) => (
              <textarea
                {...control}
                className="control min-h-40 field-sizing-content"
                value={answers[step.key] ?? ''}
                onChange={(event) => setAnswers({ ...answers, [step.key]: event.target.value })}
              />
            )}
          </Field>
          <div className="mt-2">
            <SaveStatus status={status} />
          </div>
          <div className="mt-6 flex flex-wrap-reverse gap-3">
            {index > 0 && (
              <Button variant="ghost" className="max-sm:w-full" onClick={() => goTo(index - 1)}>
                {t('Sebelumnya', 'Previous')}
              </Button>
            )}
            <Button
              variant="primary"
              className="ml-auto max-sm:w-full"
              onClick={() => (next ? goTo(index + 1) : hasNotes ? void finish() : goTo(0))}
            >
              {next
                ? `${t('Lanjut', 'Next')}: ${next.title.toLowerCase()}`
                : hasNotes
                  ? t('Selesai dan baca catatan', 'Finish and read the note')
                  : t('Ulangi dari awal', 'Start again')}
            </Button>
          </div>
          <p className="mt-5 text-sm text-muted">
            {t(
              'Menulis itu opsional. Catatan ini masuk ke jurnalmu.',
              'Writing is optional. This note goes into your journal.',
            )}
          </p>
        </Card>
      </div>
    </section>
  )
}

function PastNotes({ notes }: { notes: Journal[] }) {
  return (
    <section aria-labelledby="past-notes" className="mt-14 max-w-prose">
      <h2 id="past-notes" className="text-xl">
        {t('Catatan sebelumnya', 'Earlier notes')}
      </h2>
      <ul className="mt-2 divide-y divide-line">
        {notes.slice(0, 5).map((note) => (
          <li key={note.id}>
            <Link
              to={`/journal/${note.id}`}
              className="-mx-3 block rounded-control px-3 py-3 transition-colors hover:bg-surface"
            >
              <span className="block text-sm text-muted">{formatDate(note.date, 'long')}</span>
              <span className="block break-words">{journalTitle(note)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
