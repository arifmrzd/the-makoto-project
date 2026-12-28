import { ArrowLeft } from 'lucide-react'
import { type ReactNode, useEffect } from 'react'
import { Link } from 'react-router'

interface PageHeaderProps {
  title: string
  description?: ReactNode
  back?: { to: string; label: string }
  actions?: ReactNode
}

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | THE MAKOTO PROJECT`
  }, [title])
}

export function PageHeader({ title, description, back, actions }: PageHeaderProps) {
  usePageTitle(title)
  return (
    <header className="mb-8">
      {back && (
        <Link
          to={back.to}
          className="-ml-2 mb-3 inline-flex min-h-11 items-center gap-2 rounded-control px-2 text-sm text-silver hover:text-ink"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 className="text-3xl break-words sm:text-4xl">{title}</h1>
          {description && <div className="mt-2 max-w-prose text-silver">{description}</div>}
        </div>
        {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
      </div>
    </header>
  )
}
