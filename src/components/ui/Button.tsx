import type { ComponentProps } from 'react'

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-4 py-2 text-center text-sm font-medium transition-colors disabled:opacity-50'

const variants = {
  primary: 'bg-accent text-on-accent not-disabled:hover:bg-accent/85 not-disabled:active:bg-accent/70',
  secondary: 'border border-line-strong text-ink not-disabled:hover:bg-raised not-disabled:active:bg-line',
  ghost: 'text-silver not-disabled:hover:bg-raised not-disabled:hover:text-ink not-disabled:active:bg-line',
  danger: 'border border-danger text-danger not-disabled:hover:bg-danger/10 not-disabled:active:bg-danger/20',
}

type ButtonVariant = keyof typeof variants

/** Shared by `<button>` and `<Link>`, which differ in behaviour but not in looks. */
export function buttonClass(variant: ButtonVariant = 'secondary', extra = ''): string {
  return `${base} ${variants[variant]} ${extra}`
}

/** For a link that stands on its own line. Links inside a sentence are underlined instead. */
export const linkClass = 'inline-flex min-h-11 items-center text-sm text-accent hover:underline'

interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant
}

export function Button({ variant, className, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />
}

interface IconButtonProps extends ComponentProps<'button'> {
  label: string
}

export function IconButton({ label, className = '', children, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-grid size-11 shrink-0 place-items-center rounded-control text-silver transition-colors not-disabled:hover:bg-raised not-disabled:hover:text-ink not-disabled:active:bg-line disabled:opacity-40 ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
