import { Link } from 'react-router'
import { Loading } from '@/components/ui/feedback'
import { MoonPhase } from '@/components/ui/MoonPhase'
import { PageHeader } from '@/components/ui/PageHeader'
import { useApp } from '@/hooks/useApp'
import { useJourney } from '@/hooks/useData'
import type { DateKey, Phase, Task, Week } from '@/types/entities'
import { formatRange } from '@/utils/date'
import { journeyProgress, nextWeek, weekProgress } from '@/utils/journeyStats'
import { t } from '@/utils/language'
import { weekDates } from '@/utils/program'

export function JourneyPage() {
  const { profile, today } = useApp()
  const journey = useJourney()
  if (!journey) return <Loading />

  const { phases, weeks, tasks } = journey
  const progress = journeyProgress(weeks)
  const recommended = nextWeek(weeks)

  return (
    <>
      <PageHeader
        title={t('Perjalanan', 'Journey')}
        description={
          progress.completed === 0
            ? t(
                '12 minggu dalam empat fase. Ikuti urutannya kalau bisa, tetapi semua minggu boleh dibuka kapan saja.',
                '12 weeks in four phases. Follow the order if you can, but every week can be opened at any time.',
              )
            : t(
                `${progress.completed} dari ${progress.total} minggu selesai (${progress.percent}%).`,
                `${progress.completed} of ${progress.total} weeks complete (${progress.percent}%).`,
              )
        }
      />
      <div className="flex flex-col gap-12">
        {phases.map((phase) => (
          <PhaseSection
            key={phase.id}
            phase={phase}
            weeks={weeks.filter(({ phaseId }) => phaseId === phase.id)}
            tasks={tasks}
            startDate={profile.startDate}
            today={today}
            recommendedId={recommended?.id}
          />
        ))}
      </div>
    </>
  )
}

interface PhaseSectionProps {
  phase: Phase
  weeks: Week[]
  tasks: Task[]
  startDate: DateKey
  today: DateKey
  recommendedId?: string
}

function PhaseSection({ phase, weeks, tasks, startDate, today, recommendedId }: PhaseSectionProps) {
  return (
    <section aria-labelledby={phase.id} className="grid gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,20rem)_1fr]">
      <div className="lg:sticky lg:top-10 lg:self-start">
        <h2 id={phase.id} className="text-2xl">
          {t('Fase', 'Phase')} {phase.number}: {phase.name}
        </h2>
        <p className="mt-2 max-w-prose text-sm text-silver">{phase.description}</p>
        <p className="mt-3 text-sm text-muted first-letter:uppercase">{phase.topics.join(', ')}.</p>
      </div>
      <ol>
        {weeks.map((week) => {
          const { percent } = weekProgress(tasks.filter(({ weekId }) => weekId === week.id))
          return (
            <WeekRow
              key={week.id}
              week={week}
              percent={percent}
              dates={weekDates(startDate, week.number)}
              today={today}
              recommended={week.id === recommendedId}
            />
          )
        })}
      </ol>
    </section>
  )
}

interface WeekRowProps {
  week: Week
  percent: number
  dates: { from: DateKey; to: DateKey }
  today: DateKey
  recommended: boolean
}

function WeekRow({ week, percent, dates, today, recommended }: WeekRowProps) {
  const isCurrent = dates.from <= today && today <= dates.to
  return (
    <li className="relative not-last:before:absolute not-last:before:top-14 not-last:before:-bottom-4 not-last:before:left-[1.8125rem] not-last:before:w-px not-last:before:bg-line">
      <Link
        to={`/journey/week/${week.number}`}
        className={`flex items-start gap-4 rounded-card p-3 transition-colors hover:bg-surface ${isCurrent ? 'bg-surface' : ''}`}
      >
        <MoonPhase value={week.completedAt ? 1 : percent / 100} size={34} className="mt-0.5 shrink-0" />
        <span className="min-w-0">
          <span className="block text-sm text-muted">
            {t('Minggu', 'Week')} {week.number}, {formatRange(dates.from, dates.to)}
          </span>
          <span className="block font-display text-lg leading-snug font-semibold">{week.title}</span>
          <span className="mt-1 block text-sm text-silver">
            {weekStatus(week, percent, dates, today)}
            {recommended && <span className="text-accent"> {t('Disarankan berikutnya.', 'Suggested next.')}</span>}
          </span>
        </span>
      </Link>
    </li>
  )
}

function weekStatus(week: Week, percent: number, dates: { from: DateKey; to: DateKey }, today: DateKey): string {
  if (week.completedAt) return t('Selesai.', 'Complete.')
  const progress =
    percent > 0
      ? t(`${percent}% langkah tercapai.`, `${percent}% of the steps done.`)
      : t('Belum dikerjakan.', 'Not started.')
  if (dates.to < today) {
    return `${progress} ${t('Jadwalnya sudah lewat, tetapi masih bisa dikerjakan.', 'Its dates have passed, but you can still do it.')}`
  }
  if (dates.from > today) {
    return percent > 0 ? progress : t('Belum sampai jadwalnya.', 'Its dates have not come yet.')
  }
  return `${t('Minggu ini.', 'This week.')} ${progress}`
}
