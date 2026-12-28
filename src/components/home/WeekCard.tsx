import { Link } from 'react-router'
import { linkClass } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ProgressBar } from '@/components/ui/feedback'
import type { Task, Week } from '@/types/entities'
import { nextWeek, weekProgress } from '@/utils/journeyStats'
import { t } from '@/utils/language'
import type { ProgramPosition } from '@/utils/program'

interface WeekCardProps {
  weeks: Week[]
  tasks: Task[]
  position: ProgramPosition
  className?: string
}

/** The week on the calendar, or the next open one when the program has not started or is over. */
export function WeekCard({ weeks, tasks, position, className }: WeekCardProps) {
  const week =
    position.status === 'active' ? weeks.find(({ number }) => number === position.week) : nextWeek(weeks)
  if (!week) {
    return (
      <Card title={t('Program selesai', 'Program finished')} className={className}>
        <p className="text-sm text-silver">
          {t(
            'Semua 12 minggu sudah kamu tutup. Bandingkan asesmen pertama dan terakhirmu.',
            'You have completed all 12 weeks. Compare your first and last assessments.',
          )}
        </p>
        <Link to="/analytics" className={linkClass}>
          {t('Buka analitik', 'Open analytics')}
        </Link>
      </Card>
    )
  }
  const progress = weekProgress(tasks.filter(({ weekId }) => weekId === week.id))
  return (
    <Card title={`${t('Minggu', 'Week')} ${week.number}`} className={className}>
      <p className="font-medium">{week.title}</p>
      <div className="mt-4 mb-2">
        <ProgressBar
          value={progress.percent}
          label={`${t('Progres minggu', 'Progress in week')} ${week.number}`}
        />
      </div>
      <p className="text-sm text-muted">
        {week.completedAt
          ? t('Minggu ini sudah kamu tutup.', 'You have completed this week.')
          : t(
              `${progress.done} dari ${progress.target} langkah, ${progress.percent}%`,
              `${progress.done} of ${progress.target} steps, ${progress.percent}%`,
            )}
      </p>
      <Link to={`/journey/week/${week.number}`} className={linkClass}>
        {t('Buka minggu', 'Open week')} {week.number}
      </Link>
    </Card>
  )
}
