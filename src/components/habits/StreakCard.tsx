import { Card } from '@/components/ui/Card'
import type { Streaks } from '@/utils/habitStats'
import { noun, t } from '@/utils/language'

const dayUnit = (count: number) => noun(count, 'hari', 'day', 'days')

export function StreakCard({ streaks, className }: { streaks: Streaks; className?: string }) {
  return (
    <Card title={t('Runtunan', 'Streak')} className={className}>
      <p>
        <span className="numeric text-4xl font-medium">{streaks.current}</span>{' '}
        <span className="text-silver">{dayUnit(streaks.current)}</span>
      </p>
      <p className="mt-2 text-sm text-muted">
        {streaks.longest === 0
          ? t('Dimulai dari hari pertama yang berhasil.', 'It starts with your first successful day.')
          : t(
              `Terpanjang ${streaks.longest} hari. Catatan ini tidak hilang walau ada hari terlewat.`,
              `Longest: ${streaks.longest} ${dayUnit(streaks.longest)}. This record stays even if you miss a day.`,
            )}
      </p>
    </Card>
  )
}
