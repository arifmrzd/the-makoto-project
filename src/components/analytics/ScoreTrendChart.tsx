import { CartesianGrid, LabelList, Line, LineChart, Tooltip, YAxis } from 'recharts'
import type { Assessment } from '@/types/entities'
import type { WeekSummary } from '@/utils/analytics'
import { formatScore } from '@/utils/assessmentStats'
import { t } from '@/utils/language'
import { ChartTooltip } from './ChartTooltip'
import { AXIS_TICK, WeekAxis, weekTitle } from './WeekAxis'

interface ScoreTrendChartProps {
  weeks: WeekSummary[]
  scoreOf: (assessment: Assessment) => number
  /** What the score measures, such as "Empathy". */
  label: string
}

interface Point extends WeekSummary {
  score: number | null
  endLabel?: string
}

export function ScoreTrendChart({ weeks, scoreOf, label }: ScoreTrendChartProps) {
  const latest = weeks.findLast(({ assessment }) => assessment)
  const data = weeks.map((week): Point => {
    const score = week.assessment && scoreOf(week.assessment)
    return { ...week, score, endLabel: week === latest && score ? formatScore(score) : undefined }
  })
  return (
    <LineChart
      responsive
      data={data}
      aria-label={t(
        `Grafik garis skor per minggu: ${label}. Semua angkanya ada di tabel ringkasan.`,
        `Line chart of the score per week: ${label}. All its numbers are in the summary table.`,
      )}
      className="h-56 w-full"
      margin={{ top: 20, right: 12, bottom: 0, left: 0 }}
    >
      <CartesianGrid vertical={false} stroke="var(--line)" />
      <WeekAxis />
      <YAxis
        domain={[1, 5]}
        ticks={[1, 2, 3, 4, 5]}
        tick={AXIS_TICK}
        tickLine={false}
        axisLine={false}
        width={28}
      />
      <Tooltip
        cursor={{ stroke: 'var(--line-strong)' }}
        isAnimationActive={false}
        content={({ active, payload }) => {
          const point = payload[0]?.payload as Point | undefined
          if (!active || !point) return null
          const row =
            point.score === null
              ? { value: t('Tidak ada asesmen', 'No assessment'), label: '' }
              : { value: formatScore(point.score), label }
          return <ChartTooltip title={weekTitle(point)} rows={[row]} />
        }}
      />
      {/* Bridges weeks without an assessment. The solid line on top covers it wherever both ends have a score. */}
      <Line
        dataKey="score"
        connectNulls
        stroke="var(--line-strong)"
        strokeWidth={1.25}
        strokeDasharray="2.2 4"
        dot={false}
        activeDot={false}
        isAnimationActive={false}
      />
      <Line
        dataKey="score"
        stroke="var(--moon-lit)"
        strokeWidth={2}
        strokeLinecap="round"
        dot={{ r: 4, fill: 'var(--moon-lit)', stroke: 'var(--surface)', strokeWidth: 2 }}
        activeDot={{ r: 6, fill: 'var(--moon-lit)', stroke: 'var(--surface)', strokeWidth: 2 }}
        isAnimationActive={false}
      >
        <LabelList dataKey="endLabel" position="top" offset={10} fill="var(--ink)" fontSize={12} />
      </Line>
    </LineChart>
  )
}
