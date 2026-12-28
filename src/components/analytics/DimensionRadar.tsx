import {
  type BaseTickContentProps,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  Tooltip,
} from 'recharts'
import { DIMENSION_INFO, SCORE_LABELS } from '@/constants/dimensions'
import { type Assessment, DIMENSIONS } from '@/types/entities'
import { formatDate } from '@/utils/date'
import { t } from '@/utils/language'
import { ChartTooltip } from './ChartTooltip'

interface DimensionRadarProps {
  assessment: Assessment
  /** Drawn as an outline behind the main one. */
  comparison?: Assessment
}

interface Point {
  label: string
  score: number
  compared?: number
}

export function DimensionRadar({ assessment, comparison }: DimensionRadarProps) {
  const data = DIMENSIONS.map(
    (dimension): Point => ({
      label: DIMENSION_INFO[dimension].label,
      score: assessment.scores[dimension],
      compared: comparison?.scores[dimension],
    }),
  )
  return (
    <RadarChart
      responsive
      data={data}
      // The labels need the same room at every size, so they get a margin instead of a share of the radius.
      outerRadius="100%"
      margin={{ top: 36, right: t(88, 92), bottom: 34, left: 74 }}
      // The English labels are long on the right and short on the left.
      cx={t('50%', '47%')}
      aria-label={t(
        'Grafik radar tujuh dimensi. Semua angkanya ada di tabel di bawah atau di sampingnya.',
        'Radar chart of the seven dimensions. All its numbers are in the table below or beside it.',
      )}
      className="mx-auto aspect-4/3 w-full max-w-lg"
    >
      <PolarGrid gridType="circle" stroke="var(--line)" />
      <PolarAngleAxis
        dataKey="label"
        tick={{ fill: 'var(--silver)', fontSize: 12, width: 80 }}
        tickLine={false}
        axisLine={false}
      />
      <PolarRadiusAxis
        // Halfway between two spokes, clear of the lines and the labels.
        angle={90 - 180 / DIMENSIONS.length}
        domain={[0, 5]}
        ticks={[1, 2, 3, 4, 5]}
        tick={RingLabel}
        axisLine={false}
      />
      {comparison && (
        <Radar dataKey="compared" stroke="var(--moon-past)" strokeWidth={2} fill="none" isAnimationActive={false} />
      )}
      <Radar
        dataKey="score"
        stroke="var(--moon-lit)"
        strokeWidth={2}
        fill="var(--moon-lit)"
        fillOpacity={0.16}
        dot={{ r: 4, fill: 'var(--moon-lit)', fillOpacity: 1, stroke: 'var(--surface)', strokeWidth: 2 }}
        isAnimationActive={false}
      />
      <Tooltip
        cursor={false}
        isAnimationActive={false}
        content={({ active, payload }) => {
          const point = payload[0]?.payload as Point | undefined
          if (!active || !point) return null
          const rows = [{ value: String(point.score), label: SCORE_LABELS[point.score]!, color: 'var(--moon-lit)' }]
          if (comparison) {
            rows.push({
              value: String(point.compared),
              label: `${t('pada', 'on')} ${formatDate(comparison.date, 'short')}`,
              color: 'var(--moon-past)',
            })
          }
          return <ChartTooltip title={point.label} rows={rows} />
        }}
      />
    </RadarChart>
  )
}

/** Upright, and only on every other ring, because the rings are close together on a phone. */
function RingLabel({ x, y, payload }: BaseTickContentProps) {
  const score = Number(payload.value)
  if (score % 2 === 0) return null
  return (
    <text x={x} y={y} dy="0.35em" textAnchor="middle" fill="var(--muted)" fontSize={11}>
      {score}
    </text>
  )
}
