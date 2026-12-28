import { Card } from '@/components/ui/Card'
import type { Streaks } from '@/utils/habitStats'

export function StreakCard({ streaks, className }: { streaks: Streaks; className?: string }) {
  return (
    <Card title="Runtunan" className={className}>
      <p>
        <span className="numeric text-4xl font-medium">{streaks.current}</span> <span className="text-silver">hari</span>
      </p>
      <p className="mt-2 text-sm text-muted">
        {streaks.longest === 0
          ? 'Dimulai dari hari pertama yang berhasil.'
          : `Terpanjang ${streaks.longest} hari. Catatan ini tidak hilang walau ada hari terlewat.`}
      </p>
    </Card>
  )
}
