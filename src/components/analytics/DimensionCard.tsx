import { useState } from 'react'
import { Link } from 'react-router'
import { buttonClass } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/feedback'
import { Field } from '@/components/ui/Field'
import { ASSESSMENT_DISCLAIMER, DIMENSION_INFO } from '@/constants/dimensions'
import { type Assessment, DIMENSIONS } from '@/types/entities'
import { averageScore, formatScore } from '@/utils/assessmentStats'
import { formatDate } from '@/utils/date'
import { locale, t } from '@/utils/language'
import { DimensionRadar } from './DimensionRadar'

const NO_COMPARISON = 'none'

interface DimensionCardProps {
  /** Oldest first. */
  assessments: Assessment[]
  className?: string
}

export function DimensionCard({ assessments, className = '' }: DimensionCardProps) {
  const [shownId, setShownId] = useState('')
  const [comparedId, setComparedId] = useState('')

  const shown = assessments.find(({ id }) => id === shownId) ?? assessments.at(-1)
  if (!shown) {
    return (
      <Card title={t('Tujuh dimensi', 'Seven dimensions')} className={className}>
        <EmptyState
          title={t('Belum ada asesmen', 'No assessments yet')}
          action={
            <Link to="/analytics/assessment" className={buttonClass()}>
              {t('Isi asesmen pertama', 'Take your first assessment')}
            </Link>
          }
        >
          {t(
            'Setelah kamu menilai tujuh dimensi, bentuknya muncul di sini dan bisa dibandingkan dengan minggu lain.',
            'Once you have rated the seven dimensions, their shape appears here and can be compared with other weeks.',
          )}
        </EmptyState>
      </Card>
    )
  }

  const others = assessments.filter(({ id }) => id !== shown.id)
  const comparison =
    comparedId === NO_COMPARISON ? undefined : (others.find(({ id }) => id === comparedId) ?? others[0])

  return (
    <Card title={t('Tujuh dimensi', 'Seven dimensions')} className={`@container ${className}`}>
      {others.length > 0 && (
        <div className="mb-6 grid gap-4 @lg:grid-cols-2">
          <Field label={t('Asesmen', 'Assessment')}>
            {(control) => (
              <select
                {...control}
                className="control"
                value={shown.id}
                onChange={(event) => setShownId(event.target.value)}
              >
                <AssessmentOptions assessments={assessments} />
              </select>
            )}
          </Field>
          <Field label={t('Dibandingkan dengan', 'Compared with')}>
            {(control) => (
              <select
                {...control}
                className="control"
                value={comparison?.id ?? NO_COMPARISON}
                onChange={(event) => setComparedId(event.target.value)}
              >
                <AssessmentOptions assessments={others} />
                <option value={NO_COMPARISON}>{t('Tanpa pembanding', 'No comparison')}</option>
              </select>
            )}
          </Field>
        </div>
      )}
      <div className="grid grid-cols-1 items-center gap-x-8 gap-y-4 @xl:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <DimensionRadar assessment={shown} comparison={comparison} />
        <ScoreTable assessment={shown} comparison={comparison} />
      </div>
      {others.length === 0 && (
        <p className="mt-4 text-sm text-silver">
          {t('Perbandingan muncul setelah asesmen kedua.', 'A comparison appears after your second assessment.')}
        </p>
      )}
      <p className="mt-4 max-w-prose text-sm text-muted">{ASSESSMENT_DISCLAIMER}</p>
    </Card>
  )
}

/** Newest first, because that is the one people look for. */
function AssessmentOptions({ assessments }: { assessments: Assessment[] }) {
  return assessments.toReversed().map(({ id, date, scores }) => (
    <option key={id} value={id}>
      {formatDate(date, 'long')}: {formatScore(averageScore(scores))}
    </option>
  ))
}

const signed = new Intl.NumberFormat(locale, { signDisplay: 'exceptZero', maximumFractionDigits: 1 })
const roundScore = (score: number) => Math.round(score * 10) / 10

function ScoreTable({ assessment, comparison }: { assessment: Assessment; comparison?: Assessment }) {
  const average = roundScore(averageScore(assessment.scores))
  const comparedAverage = comparison && roundScore(averageScore(comparison.scores))
  return (
    <table className="w-full text-sm">
      <caption className="sr-only">
        {t('Skor tujuh dimensi dan selisihnya', 'Scores of the seven dimensions and the change')}
      </caption>
      <thead>
        <tr className="border-b border-line align-bottom">
          <th scope="col" className="py-2 text-left font-normal text-muted">
            {t('Dimensi', 'Dimension')}
          </th>
          {comparison && (
            <th scope="col" className="py-2 pl-2 text-right font-normal text-silver">
              <span aria-hidden="true" className="mb-1 ml-auto block h-0.5 w-6 rounded-full bg-moon-past" />
              {formatDate(comparison.date, 'short')}
            </th>
          )}
          <th scope="col" className="py-2 pl-2 text-right font-normal text-silver">
            <span aria-hidden="true" className="mb-1 ml-auto block h-0.5 w-6 rounded-full bg-moon-lit" />
            {formatDate(assessment.date, 'short')}
          </th>
          {comparison && (
            <th scope="col" className="py-2 pl-2 text-right font-normal text-muted">
              {t('Selisih', 'Change')}
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {DIMENSIONS.map((dimension) => (
          <tr key={dimension}>
            <th scope="row" className="py-1.5 text-left font-normal text-silver">
              {DIMENSION_INFO[dimension].label}
            </th>
            {comparison && <td className="numeric pl-3 text-right text-silver">{comparison.scores[dimension]}</td>}
            <td className="numeric pl-3 text-right font-medium">{assessment.scores[dimension]}</td>
            {comparison && (
              <td className="numeric pl-3 text-right">
                {signed.format(assessment.scores[dimension] - comparison.scores[dimension])}
              </td>
            )}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr className="border-t border-line">
          <th scope="row" className="py-2 text-left font-medium">
            {t('Rata-rata', 'Average')}
          </th>
          {comparedAverage !== undefined && (
            <td className="numeric pl-3 text-right text-silver">{formatScore(comparedAverage)}</td>
          )}
          <td className="numeric pl-3 text-right font-medium">{formatScore(average)}</td>
          {comparedAverage !== undefined && (
            <td className="numeric pl-3 text-right">{signed.format(average - comparedAverage)}</td>
          )}
        </tr>
      </tfoot>
    </table>
  )
}
