import type { ReactNode } from 'react'
import { t } from '@/utils/language'

/** Fades in late, because local reads usually finish before anyone would notice a wait. */
export function Loading({ label = t('Memuat data', 'Loading data') }: { label?: string }) {
  return (
    <p role="status" className="animate-late-in py-10 text-center text-muted">
      {label}...
    </p>
  )
}

interface EmptyStateProps {
  title: string
  children: ReactNode
  action?: ReactNode
}

export function EmptyState({ title, children, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start gap-3 py-2">
      <p className="font-medium">{title}</p>
      <div className="max-w-prose text-sm text-muted">{children}</div>
      {action}
    </div>
  )
}

interface ProgressBarProps {
  value: number
  label: string
}

export function ProgressBar({ value, label }: ProgressBarProps) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-1.5 overflow-hidden rounded-full bg-moon-dark"
    >
      <div
        className="h-full rounded-full bg-moon-lit transition-[width] duration-500"
        style={{ width: `${value}%` }}
      />
    </div>
  )
}
