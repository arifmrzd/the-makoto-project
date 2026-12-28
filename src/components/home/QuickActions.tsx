import { CalendarDays, CirclePause, ClipboardCheck, PenLine } from 'lucide-react'
import { Link } from 'react-router'
import { Card } from '@/components/ui/Card'
import type { DateKey } from '@/types/entities'

export function QuickActions({ today, className }: { today: DateKey; className?: string }) {
  const actions = [
    { to: '/journal/new?template=daily', label: 'Tulis refleksi hari ini', icon: PenLine },
    { to: '/profile/pause', label: 'Jalani P.A.U.S.E', icon: CirclePause },
    { to: '/analytics/assessment', label: 'Isi asesmen mingguan', icon: ClipboardCheck },
    { to: `/habits/day/${today}`, label: 'Buka detail hari ini', icon: CalendarDays },
  ]
  return (
    <Card title="Aksi cepat" className={className}>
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
