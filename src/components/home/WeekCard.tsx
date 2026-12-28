import { Link } from 'react-router'
import { linkClass } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ProgressBar } from '@/components/ui/feedback'
import type { Task, Week } from '@/types/entities'
import { nextWeek, weekProgress } from '@/utils/journeyStats'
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
      <Card title="Program selesai" className={className}>
        <p className="text-sm text-silver">Semua 12 minggu sudah kamu tutup. Bandingkan asesmen pertama dan terakhirmu.</p>
        <Link to="/analytics" className={linkClass}>
          Buka analitik
        </Link>
      </Card>
    )
  }
  const progress = weekProgress(tasks.filter(({ weekId }) => weekId === week.id))
  return (
    <Card title={`Minggu ${week.number}`} className={className}>
      <p className="font-medium">{week.title}</p>
      <div className="mt-4 mb-2">
        <ProgressBar value={progress.percent} label={`Progres minggu ${week.number}`} />
      </div>
      <p className="text-sm text-muted">
        {week.completedAt
          ? 'Minggu ini sudah kamu tutup.'
          : `${progress.done} dari ${progress.target} langkah, ${progress.percent}%`}
      </p>
      <Link to={`/journey/week/${week.number}`} className={linkClass}>
        Buka minggu {week.number}
      </Link>
    </Card>
  )
}
