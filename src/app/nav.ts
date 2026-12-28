import {
  ChartNoAxesColumn,
  House,
  ListChecks,
  type LucideIcon,
  NotebookPen,
  Route,
  UserRound,
} from 'lucide-react'

export const NAV_ITEMS: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/', label: 'Beranda', icon: House },
  { to: '/journey', label: 'Perjalanan', icon: Route },
  { to: '/habits', label: 'Kebiasaan', icon: ListChecks },
  { to: '/journal', label: 'Jurnal', icon: NotebookPen },
  { to: '/analytics', label: 'Analitik', icon: ChartNoAxesColumn },
  { to: '/profile', label: 'Profil', icon: UserRound },
]
