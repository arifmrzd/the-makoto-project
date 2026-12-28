import { CheckItem } from '@/components/ui/CheckItem'
import { MoonPhase } from '@/components/ui/MoonPhase'
import { setTaskDone } from '@/services/journeyService'
import { attempt } from '@/stores/uiStore'
import type { DateKey, Task } from '@/types/entities'
import { stepsDone } from '@/utils/journeyStats'
import { t } from '@/utils/language'

interface TaskListProps {
  tasks: Task[]
  /** The day a tick is recorded on. */
  date: DateKey
  disabled?: boolean
}

export function TaskList({ tasks, date, disabled }: TaskListProps) {
  return (
    <ul className="-mx-2.5">
      {tasks.map((task) => {
        const done = stepsDone(task)
        const daily = task.cadence === 'daily'
        return (
          <li key={task.id} className="flex items-center gap-2 pr-2.5">
            <CheckItem
              label={task.title}
              description={
                daily
                  ? t(`${done} dari ${task.target} hari`, `${done} of ${task.target} days`)
                  : t('Cukup sekali', 'Once is enough')
              }
              checked={daily ? task.completedDates.includes(date) : done > 0}
              disabled={disabled}
              onChange={(checked) => attempt(setTaskDone(task.id, date, checked))}
            />
            {daily && <MoonPhase value={done / task.target} size={22} className="shrink-0" />}
          </li>
        )
      })}
    </ul>
  )
}
