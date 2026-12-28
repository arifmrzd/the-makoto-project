import { XAxis } from 'recharts'
import type { WeekSummary } from '@/utils/analytics'
import { formatDate, formatRange } from '@/utils/date'
import { t } from '@/utils/language'

export const AXIS_TICK = { fill: 'var(--muted)', fontSize: 12 }

/** The same week scale under every chart, so they can be read against each other. */
export function WeekAxis() {
  return (
    <XAxis
      dataKey="from"
      tickFormatter={(from: string) => formatDate(from, 'short')}
      tick={AXIS_TICK}
      tickLine={false}
      axisLine={{ stroke: 'var(--line-strong)' }}
      tickMargin={8}
      minTickGap={12}
      interval="preserveStartEnd"
      padding={{ left: 8, right: 8 }}
    />
  )
}

export function weekTitle({ number, from, to }: Pick<WeekSummary, 'number' | 'from' | 'to'>): string {
  const dates = formatRange(from, to)
  return number ? `${t('Minggu', 'Week')} ${number}, ${dates}` : dates
}
