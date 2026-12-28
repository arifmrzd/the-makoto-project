import { type ReactNode, useId } from 'react'

interface Option<T> {
  value: T
  label: ReactNode
  /** Full name for screen readers when `label` is shortened, such as a bare number. */
  name?: string
}

interface ChoiceGroupProps<T> {
  legend: string
  description?: ReactNode
  /** Shared by the radio inputs, so it must be unique on the page. */
  name: string
  options: Option<T>[]
  value: T | undefined
  onChange: (value: T) => void
  /** A line under the choices, replaced by `error` when there is one. */
  note?: string
  error?: string
  className?: string
}

/** One choice out of a few, built on native radio buttons so the arrow keys work. */
export function ChoiceGroup<T extends string | number | null>({
  legend,
  description,
  name,
  options,
  value,
  onChange,
  note,
  error,
  className = '',
}: ChoiceGroupProps<T>) {
  const id = useId()
  const describedBy = [description && `${id}-description`, error && `${id}-error`].filter(Boolean).join(' ')
  return (
    <fieldset aria-describedby={describedBy || undefined} className={`min-w-0 ${className}`}>
      <legend className="text-sm font-medium">{legend}</legend>
      {description && (
        <p id={`${id}-description`} className="mt-1 text-sm text-muted">
          {description}
        </p>
      )}
      <div className="mt-1.5 flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={String(option.value)}
            className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-control border border-line-strong px-3 text-sm transition-colors hover:bg-raised has-checked:border-accent has-checked:bg-accent has-checked:font-medium has-checked:text-on-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
          >
            <input
              type="radio"
              name={name}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              aria-label={option.name}
              className="absolute inset-0 size-full opacity-0"
            />
            {option.label}
          </label>
        ))}
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      ) : (
        note && <p className="mt-2 text-sm text-silver">{note}</p>
      )}
    </fieldset>
  )
}
