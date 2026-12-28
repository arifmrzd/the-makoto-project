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
      <Card title="Tujuh dimensi" className={className}>
        <EmptyState
          title="Belum ada asesmen"
          action={
            <Link to="/analytics/assessment" className={buttonClass()}>
              Isi asesmen pertama
            </Link>
          }
        >
          Setelah kamu menilai tujuh dimensi, bentuknya muncul di sini dan bisa dibandingkan dengan minggu lain.
        </EmptyState>
      </Card>
    )
  }

  const others = assessments.filter(({ id }) => id !== shown.id)
  const comparison =
    comparedId === NO_COMPARISON ? undefined : (others.find(({ id }) => id === comparedId) ?? others[0])

  return (
    <Card title="Tujuh dimensi" className={`@container ${className}`}>
      {others.length > 0 && (
        <div className="mb-6 grid gap-4 @lg:grid-cols-2">
          <Field label="Asesmen">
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
          <Field label="Dibandingkan dengan">
            {(control) => (
              <select
                {...control}
                className="control"
                value={comparison?.id ?? NO_COMPARISON}
                onChange={(event) => setComparedId(event.target.value)}
              >
                <AssessmentOptions assessments={others} />
                <option value={NO_COMPARISON}>Tanpa pembanding</option>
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
        <p className="mt-4 text-sm text-silver">Perbandingan muncul setelah asesmen kedua.</p>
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

const signed = new Intl.NumberFormat('id-ID', { signDisplay: 'exceptZero', maximumFractionDigits: 1 })
const roundScore = (score: number) => Math.round(score * 10) / 10

function ScoreTable({ assessment, comparison }: { assessment: Assessment; comparison?: Assessment }) {
  const average = roundScore(averageScore(assessment.scores))
  const comparedAverage = comparison && roundScore(averageScore(comparison.scores))
  return (
    <table className="w-full text-sm">
      <caption className="sr-only">Skor tujuh dimensi dan selisihnya</caption>
      <thead>
        <tr className="border-b border-line align-bottom">
          <th scope="col" className="py-2 text-left font-normal text-muted">
            Dimensi
          </th>
          {comparison && (
            <th scope="col" className="py-2 pl-2 text-right font-normal whitespace-nowrap text-silver">
              <span aria-hidden="true" className="mb-1 ml-auto block h-0.5 w-6 rounded-full bg-moon-past" />
              {formatDate(comparison.date, 'short')}
            </th>
          )}
          <th scope="col" className="py-2 pl-2 text-right font-normal whitespace-nowrap text-silver">
            <span aria-hidden="true" className="mb-1 ml-auto block h-0.5 w-6 rounded-full bg-moon-lit" />
            {formatDate(assessment.date, 'short')}
          </th>
          {comparison && (
            <th scope="col" className="py-2 pl-2 text-right font-normal text-muted">
              Selisih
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
            Rata-rata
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
