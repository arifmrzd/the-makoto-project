import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { useShownValue } from '@/hooks/useShownValue'

interface CheckItemProps {
  checked: boolean
  /** Resolves to whether the change was stored. */
  onChange: (checked: boolean) => Promise<boolean>
  label: string
  description?: ReactNode
  disabled?: boolean
}

export function CheckItem({ checked, onChange, label, description, disabled }: CheckItemProps) {
  const [shown, change] = useShownValue(checked, onChange)
  return (
    <label className="relative flex min-h-12 flex-1 items-start gap-3 rounded-control p-2.5 transition-colors has-enabled:hover:bg-raised">
      <input
        type="checkbox"
        checked={shown}
        disabled={disabled}
        onChange={(event) => void change(event.target.checked)}
        // Covers the whole row, so touch exploration in a screen reader finds it where it is drawn.
        className="peer absolute inset-0 size-full opacity-0"
      />
      <span
        aria-hidden="true"
        className="grid size-6 shrink-0 place-items-center rounded-md border border-line-strong text-transparent transition-colors peer-checked:border-accent peer-checked:bg-accent peer-checked:text-on-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent peer-disabled:opacity-50"
      >
        <Check size={16} strokeWidth={3} />
      </span>
      <span className="min-w-0 pt-0.5">
        <span className="block text-[0.9375rem] leading-snug break-words">{label}</span>
        {description && <span className="mt-0.5 block text-sm text-muted">{description}</span>}
      </span>
    </label>
  )
}
