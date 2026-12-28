import { type FormEvent, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { ChoiceGroup } from '@/components/ui/ChoiceGroup'
import { Field } from '@/components/ui/Field'
import { Loading } from '@/components/ui/feedback'
import { PageHeader } from '@/components/ui/PageHeader'
import { ASSESSMENT_DISCLAIMER, DIMENSION_INFO, SCORE_LABELS } from '@/constants/dimensions'
import { useApp } from '@/hooks/useApp'
import { useAssessments } from '@/hooks/useData'
import { submitAssessment } from '@/services/assessmentService'
import { attempt } from '@/stores/uiStore'
import { type Assessment, DIMENSIONS, type Scores } from '@/types/entities'
import { averageScore, formatScore } from '@/utils/assessmentStats'
import { formatDate } from '@/utils/date'
import { t } from '@/utils/language'
import { getProgramPosition } from '@/utils/program'

const SCORE_OPTIONS = [1, 2, 3, 4, 5].map((score) => ({
  value: score,
  label: <span className="numeric text-base">{score}</span>,
  name: `${score}, ${SCORE_LABELS[score]}`,
}))

export function AssessmentPage() {
  const { profile, today } = useApp()
  const assessments = useAssessments()
  if (!assessments) return <Loading />

  const position = getProgramPosition(profile.startDate, today)
  const week = position.status === 'active' ? position.week : null
  const previous = week === null ? undefined : assessments.findLast(({ weekNumber }) => weekNumber === week)

  return (
    <>
      <PageHeader
        title={t('Asesmen mingguan', 'Weekly assessment')}
        description={
          week === null
            ? t(
                'Nilai tujuh hal tentang dirimu belakangan ini. Entri ini dicatat di luar jadwal program.',
                'Rate seven things about yourself in recent days. This entry is recorded outside the program schedule.',
              )
            : t(
                `Minggu ${week} dari 12. Nilai tujuh hal tentang dirimu selama minggu ini.`,
                `Week ${week} of 12. Rate seven things about yourself this week.`,
              )
        }
        back={{ to: '/analytics', label: t('Analitik', 'Analytics') }}
      />
      {previous && (
        <p className="mb-6 max-w-prose rounded-control border border-line-strong px-4 py-3 text-sm text-silver">
          {t(
            `Kamu sudah mengisi asesmen minggu ${week} pada ${formatDate(previous.date, 'long')}. Mengisi lagi akan menambah entri baru, yang lama tidak berubah.`,
            `You already took the assessment for week ${week} on ${formatDate(previous.date, 'long')}. Taking it again adds a new entry and leaves the old one unchanged.`,
          )}
        </p>
      )}
      <div className="grid items-start gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
        <AssessmentForm />
        <div className="flex flex-col gap-8 lg:sticky lg:top-10">
          <p className="text-sm text-muted">{ASSESSMENT_DISCLAIMER}</p>
          <History assessments={assessments} />
        </div>
      </div>
    </>
  )
}

function AssessmentForm() {
  const { today } = useApp()
  const navigate = useNavigate()
  const form = useRef<HTMLFormElement>(null)
  const [scores, setScores] = useState<Partial<Scores>>({})
  const [reflection, setReflection] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    const missing = DIMENSIONS.find((dimension) => scores[dimension] === undefined)
    if (missing) {
      form.current?.querySelector<HTMLInputElement>(`input[name="${missing}"]`)?.focus()
      return
    }
    setSaving(true)
    const saved = await attempt(
      submitAssessment({ scores: scores as Scores, reflection }, today),
      t('Asesmen disimpan.', 'Assessment saved.'),
    )
    if (saved) await navigate('/analytics')
    // Also after a save: another navigation can interrupt this one, which leaves the form on screen.
    setSaving(false)
  }

  return (
    <form ref={form} noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-9">
      <p className="text-silver">
        {t(
          '1 berarti perlu banyak perbaikan, 5 berarti konsisten dan menyatu.',
          'From 1 (needs significant improvement) to 5 (consistent and integrated).',
        )}
      </p>
      {DIMENSIONS.map((dimension) => {
        const { label, description } = DIMENSION_INFO[dimension]
        const score = scores[dimension]
        return (
          <ChoiceGroup
            key={dimension}
            legend={label}
            description={description}
            name={dimension}
            options={SCORE_OPTIONS}
            value={score}
            onChange={(value) => setScores((current) => ({ ...current, [dimension]: value }))}
            note={score === undefined ? t('Belum dipilih', 'Not chosen yet') : SCORE_LABELS[score]}
            error={
              submitted && score === undefined
                ? `${t('Pilih satu skor untuk', 'Choose a score for')} ${label.toLowerCase()}.`
                : undefined
            }
          />
        )
      })}
      <Field
        label={t('Refleksi (opsional)', 'Reflection (optional)')}
        hint={t('Apa yang membuat skormu seperti ini?', 'What made your scores turn out like this?')}
        className="max-w-prose"
      >
        {(control) => (
          <textarea
            {...control}
            className="control min-h-32 field-sizing-content"
            value={reflection}
            onChange={(event) => setReflection(event.target.value)}
          />
        )}
      </Field>
      <Button type="submit" variant="primary" disabled={saving} className="self-start">
        {saving ? t('Menyimpan...', 'Saving...') : t('Simpan asesmen', 'Save assessment')}
      </Button>
    </form>
  )
}

function History({ assessments }: { assessments: Assessment[] }) {
  return (
    <section aria-labelledby="assessment-history">
      <h2 id="assessment-history" className="text-xl">
        {t('Riwayat', 'History')}
      </h2>
      {assessments.length === 0 && (
        <p className="mt-2 text-sm text-muted">
          {t(
            'Belum ada. Asesmen pertamamu akan menjadi titik pembanding.',
            'Nothing yet. Your first assessment will be the point of comparison.',
          )}
        </p>
      )}
      <ul className="mt-2 divide-y divide-line">
        {assessments.toReversed().map(({ id, date, weekNumber, scores, reflection }) => (
          <li key={id}>
            <details>
              <summary className="min-h-11 content-center py-2 text-sm">
                {formatDate(date, 'long')}
                {weekNumber && `, ${t('minggu', 'week')} ${weekNumber}`}: {t('rata-rata', 'average')}{' '}
                <span className="numeric font-medium">{formatScore(averageScore(scores))}</span>
              </summary>
              <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5 pb-3 text-sm">
                {DIMENSIONS.map((dimension) => (
                  <div key={dimension} className="contents">
                    <dt className="text-silver">{DIMENSION_INFO[dimension].label}</dt>
                    <dd className="numeric">{scores[dimension]}</dd>
                  </div>
                ))}
              </dl>
              {reflection && <p className="pb-4 text-sm break-words whitespace-pre-wrap text-silver">{reflection}</p>}
            </details>
          </li>
        ))}
      </ul>
    </section>
  )
}
