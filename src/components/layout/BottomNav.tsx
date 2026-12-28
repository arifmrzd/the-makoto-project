import { NavLink } from 'react-router'
import { NAV_ITEMS } from '@/app/nav'
import { t } from '@/utils/language'

export function BottomNav() {
  return (
    <nav
      aria-label={t('Navigasi utama', 'Main navigation')}
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-sunken pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="flex justify-between px-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <li key={to} className="min-w-11 flex-auto">
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex min-h-14 flex-col items-center justify-center gap-1 rounded-control text-[0.6875rem] tracking-tight transition-colors ${
                  isActive ? 'font-semibold text-accent' : 'text-silver active:text-ink'
                }`
              }
            >
              <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
