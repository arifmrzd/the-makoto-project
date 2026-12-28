import { useState } from 'react'
import { Link } from 'react-router'
import { DimensionCard } from '@/components/analytics/DimensionCard'
import { HabitRateChart } from '@/components/analytics/HabitRateChart'
import { ScoreTrendChart } from '@/components/analytics/ScoreTrendChart'
import { WeeklyTable } from '@/components/analytics/WeeklyTable'
import { StreakCard } from '@/components/habits/StreakCard'
import { buttonClass, linkClass } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ChoiceGroup } from '@/components/ui/ChoiceGroup'
import { EmptyState, Loading, ProgressBar } from '@/components/ui/feedback'
import { Field } from '@/components/ui/Field'
import { MoonPhase } from '@/components/ui/MoonPhase'
import { PageHeader } from '@/components/ui/PageHeader'
import { DIMENSION_INFO } from '@/constants/dimensions'
import { useApp } from '@/hooks/useApp'
import { useAssessments, useHabitData, useJournals, useJourney } from '@/hooks/useData'
import { type Assessment, type Dimension, DIMENSIONS, type Week } from '@/types/entities'
import { weeklySummaries, type WeekSummary } from '@/utils/analytics'
import { averageScore } from '@/utils/assessmentStats'
import { completionRate, overallStreaks, progressByDay } from '@/utils/habitStats'
import { journeyProgress } from '@/utils/journeyStats'

const AVERAGE = 'average'
const RANGES = [
  { value: 4, label: '4 minggu' },
  { value: 12, label: '12 minggu' },
  { value: null, label: 'Semua' },
]

export function AnalyticsPage() {
  const { profile, settings, today } = useApp()
  const habitData = useHabitData()
  const journey = useJourney()
  const journals = useJournals()
  const assessments = useAssessments()
  const [range, setRange] = useState<number | null>(12)
  const [measure, setMeasure] = useState<Dimension | typeof AVERAGE>(AVERAGE)
  if (!habitData || !journey || !journals || !assessments) return <Loading />

  const { habits, logs } = habitData
  const records = { habits, logs, journals, assessments, tasks: journey.tasks }
  const weeks = weeklySummaries(records, profile.startDate, today, range)
  const scoreOf = ({ scores }: Assessment) => (measure === AVERAGE ? averageScore(scores) : scores[measure])
  const measureLabel = measure === AVERAGE ? 'Rata-rata tujuh dimensi' : DIMENSION_INFO[measure].label

  return (
    <>
      <PageHeader
        title="Analitik"
        description="Semua angka dihitung dari catatanmu sendiri di perangkat ini."
        actions={
          <Link to="/analytics/assessment" className={buttonClass('primary')}>
            Isi asesmen
          </Link>
        }
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <DimensionCard assessments={assessments} className="sm:col-span-2" />
        <JourneyCard weeks={journey.weeks} />
        <StreakCard streaks={overallStreaks(habits, logs, today, settings.successThreshold)} />
      </div>

      <div className="mt-12 mb-5 flex flex-wrap items-end gap-x-8 gap-y-5">
        <ChoiceGroup legend="Rentang" name="range" options={RANGES} value={range} onChange={setRange} />
        <Field label="Skor yang ditampilkan" className="w-full sm:w-72">
          {(control) => (
            <select
              {...control}
              className="control"
              value={measure}
              onChange={(event) => setMeasure(event.target.value as Dimension | typeof AVERAGE)}
            >
              <option value={AVERAGE}>Rata-rata tujuh dimensi</option>
              {DIMENSIONS.map((dimension) => (
                <option key={dimension} value={dimension}>
                  {DIMENSION_INFO[dimension].label}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <HabitRateCard
          weeks={weeks}
          rate={completionRate(progressByDay(habits, logs, weeks[0]!.from, today), today)}
        />
        <Card title="Skor asesmen">
          <p className="mb-4 text-sm text-silver">{measureLabel}, skala 1 sampai 5</p>
          {weeks.some(({ assessment }) => assessment) ? (
            <ScoreTrendChart weeks={weeks} scoreOf={scoreOf} label={measureLabel} />
          ) : (
            <EmptyState title="Tidak ada asesmen di rentang ini">
              Isi asesmen minggu ini, atau pilih rentang yang lebih panjang.
            </EmptyState>
          )}
        </Card>
        <Card title="Ringkasan tiap minggu" className="lg:col-span-2">
          <WeeklyTable weeks={weeks} scoreOf={scoreOf} />
        </Card>
      </div>
    </>
  )
}

function JourneyCard({ weeks }: { weeks: Week[] }) {
  const { completed, total, percent } = journeyProgress(weeks)
  return (
    <Card title="Perjalanan">
      <p className="mb-3">
        <span className="numeric text-4xl font-medium">{percent}%</span>
      </p>
      <ProgressBar value={percent} label="Progres perjalanan" />
      <p className="mt-3 text-sm text-muted">
        {completed} dari {total} minggu sudah kamu tutup.
      </p>
      <Link to="/journey" className={linkClass}>
        Buka perjalanan
      </Link>
    </Card>
  )
}

function HabitRateCard({ weeks, rate }: { weeks: WeekSummary[]; rate: number | null }) {
  const hasGap = weeks.some(({ habitRate }) => habitRate === null)
  return (
    <Card title="Kebiasaan yang selesai">
      {rate === null ? (
        <EmptyState
          title="Belum ada catatan di rentang ini"
          action={
            <Link to="/habits" className={buttonClass()}>
              Buka kebiasaan
            </Link>
          }
        >
          Grafik muncul setelah kamu mencentang kebiasaan pertama.
        </EmptyState>
      ) : (
        <>
          <p className="mb-4 text-sm text-silver">
            <span className="numeric font-medium text-ink">{rate}%</span> dari semua kebiasaan terjadwal di rentang ini
          </p>
          <HabitRateChart weeks={weeks} />
          {hasGap && (
            <p className="mt-3 flex items-center gap-2 text-sm text-muted">
              <MoonPhase value={null} size={14} />
              Tidak ada catatan, bukan nol persen
            </p>
          )}
        </>
      )}
    </Card>
  )
}
