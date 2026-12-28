import { useEffect, useRef } from 'react'
import { Navigate, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { BottomNav } from '@/components/layout/BottomNav'
import { ConnectionStatus } from '@/components/layout/ConnectionStatus'
import { Sidebar } from '@/components/layout/Sidebar'
import { Wordmark } from '@/components/layout/Wordmark'
import { Loading } from '@/components/ui/feedback'
import { AppContext, useSetupState } from '@/hooks/useApp'
import { useToday } from '@/hooks/useClock'
import { useReminder } from '@/hooks/useReminder'
import { useTheme } from '@/hooks/useTheme'
import type { AppSettings, UserProfile } from '@/types/entities'
import { t } from '@/utils/language'

/** Loads what every page needs and sends new users to onboarding. */
export function AppShell() {
  const setup = useSetupState()
  if (!setup) return <Loading />
  const { profile, settings } = setup
  if (!profile || !settings?.onboardingCompletedAt) return <Navigate to="/onboarding" replace />
  return <Layout profile={profile} settings={settings} />
}

function Layout({ profile, settings }: { profile: UserProfile; settings: AppSettings }) {
  const today = useToday()
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const previousPath = useRef(pathname)
  useTheme(settings.theme)
  useReminder(settings)

  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <AppContext value={{ profile, settings, today }}>
      <button
        type="button"
        onClick={() => main.current?.focus()}
        className="fixed top-2 left-2 z-40 -translate-y-20 rounded-control bg-accent px-4 py-3 text-sm font-medium text-on-accent focus:translate-y-0"
      >
        {t('Lewati ke isi halaman', 'Skip to content')}
      </button>
      <div className="flex min-h-dvh">
        <Sidebar />
        <div className="min-w-0 flex-1">
          <header className="flex items-center justify-between gap-4 px-4 pt-4 md:hidden">
            <Wordmark />
            <ConnectionStatus compact />
          </header>
          <main
            ref={main}
            tabIndex={-1}
            className="mx-auto w-full max-w-6xl px-4 pt-6 pb-28 outline-none sm:px-6 md:pb-12 lg:px-10 lg:pt-10"
          >
            <Outlet />
          </main>
        </div>
      </div>
      <BottomNav />
      <ScrollRestoration />
    </AppContext>
  )
}
