import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { NavLink } from 'react-router'
import { NAV_ITEMS } from '@/app/nav'
import { useUiStore } from '@/stores/uiStore'
import { t } from '@/utils/language'
import { ConnectionStatus } from './ConnectionStatus'
import { Wordmark } from './Wordmark'

export function Sidebar() {
  const collapsed = useUiStore(({ sidebarCollapsed }) => sidebarCollapsed)
  const toggle = useUiStore(({ toggleSidebar }) => toggleSidebar)
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose
  const toggleLabel = collapsed ? t('Buka menu', 'Expand menu') : t('Ciutkan menu', 'Collapse menu')

  return (
    <div
      className={`sticky top-0 hidden h-dvh shrink-0 flex-col overflow-y-auto bg-sunken p-3 md:flex ${collapsed ? 'w-17' : 'w-60'}`}
    >
      <div className="px-2.5 py-4">
        <Wordmark compact={collapsed} />
      </div>
      <nav aria-label={t('Navigasi utama', 'Main navigation')} className="mt-4">
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                title={collapsed ? label : undefined}
                className={({ isActive }) =>
                  `flex min-h-11 items-center gap-3 rounded-control px-3 text-sm transition-colors ${
                    isActive ? 'bg-raised font-medium text-ink' : 'text-silver hover:bg-surface hover:text-ink'
                  }`
                }
              >
                <Icon size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
                <span className={collapsed ? 'sr-only' : undefined}>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-auto flex flex-col gap-1 pt-6">
        <div className="px-3 py-2">
          <ConnectionStatus compact={collapsed} />
        </div>
        <button
          type="button"
          onClick={toggle}
          aria-expanded={!collapsed}
          title={collapsed ? toggleLabel : undefined}
          className="flex min-h-11 items-center gap-3 rounded-control px-3 text-sm text-silver transition-colors hover:bg-surface hover:text-ink active:bg-raised"
        >
          <ToggleIcon size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
          <span className={collapsed ? 'sr-only' : undefined}>{toggleLabel}</span>
        </button>
      </div>
    </div>
  )
}
