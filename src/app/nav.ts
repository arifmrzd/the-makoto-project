import {
  ChartNoAxesColumn,
  House,
  ListChecks,
  type LucideIcon,
  NotebookPen,
  Route,
  UserRound,
} from 'lucide-react'
import { t } from '@/utils/language'

export const NAV_ITEMS: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/', label: t('Beranda', 'Home'), icon: House },
  { to: '/journey', label: t('Perjalanan', 'Journey'), icon: Route },
  { to: '/habits', label: t('Kebiasaan', 'Habits'), icon: ListChecks },
  { to: '/journal', label: t('Jurnal', 'Journal'), icon: NotebookPen },
  { to: '/analytics', label: t('Analitik', 'Analytics'), icon: ChartNoAxesColumn },
  { to: '/profile', label: t('Profil', 'Profile'), icon: UserRound },
]
