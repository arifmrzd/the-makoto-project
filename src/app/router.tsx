import { createHashRouter, redirect } from 'react-router'
import { Loading } from '@/components/ui/feedback'
import { AssessmentPage } from '@/pages/AssessmentPage'
import { DataPage } from '@/pages/DataPage'
import { DayDetailPage } from '@/pages/DayDetailPage'
import { HabitDetailPage } from '@/pages/HabitDetailPage'
import { HabitsPage } from '@/pages/HabitsPage'
import { HomePage } from '@/pages/HomePage'
import { JournalDetailPage } from '@/pages/JournalDetailPage'
import { JournalEditPage } from '@/pages/JournalEditPage'
import { JournalPage } from '@/pages/JournalPage'
import { JourneyPage } from '@/pages/JourneyPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { OnboardingPage } from '@/pages/OnboardingPage'
import { PausePage } from '@/pages/PausePage'
import { PersonalCodePage } from '@/pages/PersonalCodePage'
import { ProfilePage } from '@/pages/ProfilePage'
import { SettingsPage } from '@/pages/SettingsPage'
import { WeekDetailPage } from '@/pages/WeekDetailPage'
import { getSettings } from '@/services/settingsService'
import { newId } from '@/utils/id'
import { AppShell } from './AppShell'
import { ErrorPage } from './ErrorPage'

export const router = createHashRouter([
  {
    // Live queries stay silent when the database cannot be opened. This read fails, and ErrorPage says why.
    loader: getSettings,
    HydrateFallback: Loading,
    ErrorBoundary: ErrorPage,
    children: [
      { path: 'onboarding', Component: OnboardingPage },
      {
        Component: AppShell,
        children: [
          { index: true, Component: HomePage },
          { path: 'journey', Component: JourneyPage },
          { path: 'journey/week/:number', Component: WeekDetailPage },
          { path: 'habits', Component: HabitsPage },
          { path: 'habits/day/:date', Component: DayDetailPage },
          { path: 'habits/:habitId', Component: HabitDetailPage },
          { path: 'journal', Component: JournalPage },
          {
            path: 'journal/new',
            loader: ({ request }) => redirect(`/journal/${newId()}/edit${new URL(request.url).search}`),
          },
          { path: 'journal/:journalId', Component: JournalDetailPage },
          { path: 'journal/:journalId/edit', Component: JournalEditPage },
          {
            path: 'analytics',
            // Keeps Recharts, a third of all code, out of the first load.
            lazy: async () => ({ Component: (await import('@/pages/AnalyticsPage')).AnalyticsPage }),
          },
          { path: 'analytics/assessment', Component: AssessmentPage },
          { path: 'profile', Component: ProfilePage },
          { path: 'profile/code', Component: PersonalCodePage },
          { path: 'profile/pause', Component: PausePage },
          { path: 'profile/settings', Component: SettingsPage },
          { path: 'profile/data', Component: DataPage },
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
])
