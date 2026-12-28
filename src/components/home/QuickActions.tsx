import { CalendarDays, CirclePause, ClipboardCheck, PenLine } from 'lucide-react'
import { Link } from 'react-router'
import { Card } from '@/components/ui/Card'
import type { DateKey } from '@/types/entities'
import { t } from '@/utils/language'

export function QuickActions({ today, className }: { today: DateKey; className?: string }) {
  const actions = [
    { to: '/journal/new?template=daily', label: t('Tulis refleksi hari ini', "Write today's reflection"), icon: PenLine },
    { to: '/profile/pause', label: t('Jalani P.A.U.S.E', 'Go through P.A.U.S.E'), icon: CirclePause },
    {
      to: '/analytics/assessment',
      label: t('Isi asesmen mingguan', 'Take the weekly assessment'),
      icon: ClipboardCheck,
    },
    {
      to: `/habits/day/${today}`,
      label: t('Buka detail hari ini', "Open today's details"),
      icon: CalendarDays,
    },
  ]
  return (
    <Card title={t('Aksi cepat', 'Quick actions')} className={className}>
      <ul className="-mx-2.5">
        {actions.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              className="flex min-h-12 items-center gap-3 rounded-control px-2.5 text-[0.9375rem] transition-colors hover:bg-raised"
            >
              <Icon size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-accent" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  )
}
