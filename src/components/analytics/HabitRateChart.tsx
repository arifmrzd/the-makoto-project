import { Bar, BarChart, type BarShapeProps, CartesianGrid, LabelList, Rectangle, Tooltip, YAxis } from 'recharts'
import type { WeekSummary } from '@/utils/analytics'
import { noun, t } from '@/utils/language'
import { ChartTooltip } from './ChartTooltip'
import { AXIS_TICK, WeekAxis, weekTitle } from './WeekAxis'

export function HabitRateChart({ weeks }: { weeks: WeekSummary[] }) {
  const latest = weeks.findLast(({ habitRate }) => habitRate !== null)
  // A week without records keeps a place on the baseline, where WeekBar draws the dashed ring.
  const data = weeks.map((week) => ({
    ...week,
    height: week.habitRate ?? 0,
    label: week === latest ? `${week.habitRate}%` : undefined,
  }))
  return (
    <BarChart
      responsive
      data={data}
      aria-label={t(
        'Grafik batang persentase kebiasaan yang selesai per minggu. Semua angkanya ada di tabel ringkasan.',
        'Bar chart of the percentage of habits done per week. All its numbers are in the summary table.',
      )}
      className="h-56 w-full"
      margin={{ top: 20, right: 0, bottom: 0, left: 0 }}
    >
      <CartesianGrid vertical={false} stroke="var(--line)" />
      <WeekAxis />
      <YAxis
        domain={[0, 100]}
        ticks={[0, 50, 100]}
        tickFormatter={(value: number) => `${value}%`}
        tick={AXIS_TICK}
        tickLine={false}
        axisLine={false}
        width={44}
      />
      <Tooltip
        cursor={{ fill: 'var(--raised)' }}
        isAnimationActive={false}
        content={({ active, payload }) => {
          const week = payload[0]?.payload as WeekSummary | undefined
          if (!active || !week) return null
          const rows =
            week.habitRate === null
              ? [{ value: t('Tidak ada catatan', 'No record'), label: '' }]
              : [
                  { value: `${week.habitRate}%`, label: t('kebiasaan selesai', 'habits done') },
                  {
                    value: String(week.recordedDays),
                    label: noun(week.recordedDays, 'hari tercatat', 'day recorded', 'days recorded'),
                  },
                ]
          return <ChartTooltip title={weekTitle(week)} rows={rows} />
        }}
      />
      <Bar dataKey="height" maxBarSize={24} shape={WeekBar} isAnimationActive={false}>
        <LabelList dataKey="label" position="top" fill="var(--ink)" fontSize={12} />
      </Bar>
    </BarChart>
  )
}

function WeekBar({ x, y, width, height, payload }: BarShapeProps) {
  if ((payload as WeekSummary).habitRate === null) {
    return (
      <circle
        cx={x + width / 2}
        cy={y - 9}
        r={5}
        fill="none"
        stroke="var(--line-strong)"
        strokeWidth={1.25}
        strokeDasharray="2.2 2.2"
      />
    )
  }
  // A recorded zero still draws a sliver, so it does not look like a gap.
  const visible = Math.max(height, 2)
  return (
    <Rectangle x={x} y={y + height - visible} width={width} height={visible} radius={[4, 4, 0, 0]} fill="var(--moon-lit)" />
  )
}
