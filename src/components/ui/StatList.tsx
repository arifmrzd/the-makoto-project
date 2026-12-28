import { t } from '@/utils/language'

interface Stat {
  label: string
  /** `null` means there is no data, which is shown as text instead of a number. */
  value: number | null
  unit: string
  empty?: string
}

export function StatList({ items, className = '' }: { items: Stat[]; className?: string }) {
  return (
    <dl className={`flex flex-wrap gap-x-10 gap-y-5 ${className}`}>
      {items.map(({ label, value, unit, empty = t('Belum ada data', 'No data yet') }) => (
        <div key={label}>
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="mt-1">
            {value === null ? (
              <span className="text-silver">{empty}</span>
            ) : (
              <>
                <span className="numeric text-3xl font-medium">{value}</span>
                <span className="text-silver">
                  {unit === '%' ? '' : ' '}
                  {unit}
                </span>
              </>
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}
