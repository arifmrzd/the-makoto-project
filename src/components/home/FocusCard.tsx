import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { SaveStatus } from '@/components/ui/SaveStatus'
import { useAutosave } from '@/hooks/useAutosave'
import { saveDailyNote } from '@/services/dailyNoteService'
import type { DailyNote, DateKey } from '@/types/entities'
import { t } from '@/utils/language'

interface FocusCardProps {
  date: DateKey
  /** The stored row for `date`, or null when nothing was written that day. */
  stored: DailyNote | null
  title?: string
  className?: string
}

export function FocusCard({
  date,
  stored,
  title = t('Fokus hari ini', "Today's focus"),
  className,
}: FocusCardProps) {
  const [focus, setFocus] = useState(stored?.focus ?? '')
  const { status } = useAutosave(focus, (value, closing) =>
    saveDailyNote(date, { focus: value }, closing ? stored : undefined),
  )
  return (
    <Card title={title} className={className}>
      <textarea
        aria-label={title}
        rows={2}
        className="control field-sizing-content min-h-18 resize-none"
        maxLength={160}
        placeholder={t('Satu hal yang ingin kamu jaga', 'One thing you want to hold on to')}
        value={focus}
        onChange={(event) => setFocus(event.target.value)}
      />
      <div className="mt-2">
        <SaveStatus status={status} />
      </div>
    </Card>
  )
}
